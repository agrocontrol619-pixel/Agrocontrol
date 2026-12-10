from decimal import Decimal, InvalidOperation
from django.utils import timezone
from rest_framework import status as http_status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from users.permissions import IsProductionStaff, is_ganadero_user
from rest_framework.response import Response
from django.db.models import Sum, Avg, Count, OuterRef, Subquery, DecimalField, Q, Value, F
from django.db.models.functions import Coalesce, TruncMonth

from livestock.models import Animal
from lots.models import Lot
from weighing.models import Weighing
from feeding.models import FeedingRecord
from veterinary.models import Treatment
from costs.models import CostRecord
from .serializers import (
    FinancialSummarySerializer,
    LotWeightReportSerializer,
    ZootechnicalReportSerializer,
    HealthAndPasturesReportSerializer,
)


def _latest_weighing_subquery(field='peso_actual'):
    return (
        Weighing.objects.filter(animal=OuterRef('pk'))
        .order_by('-fecha', '-id')
        .values(field)[:1]
    )


def _scoped_querysets(user):
    """Retorna querysets filtrados por usuario si el rol es Ganadero/Cliente."""
    ganadero = is_ganadero_user(user)
    animals_qs = Animal.objects.all()
    lots_qs = Lot.objects.all()
    costs_qs = CostRecord.objects.all()
    feeding_qs = FeedingRecord.objects.all()
    treatments_qs = Treatment.objects.all()
    weighings_qs = Weighing.objects.all()

    if ganadero:
        animals_qs = animals_qs.filter(Q(owner=user) | Q(lote__owner=user))
        lots_qs = lots_qs.filter(owner=user)
        costs_qs = costs_qs.filter(
            Q(owner=user) | Q(lote__owner=user) | Q(animal__owner=user) | Q(animal__lote__owner=user)
        )
        feeding_qs = feeding_qs.filter(lote__owner=user)
        treatments_qs = treatments_qs.filter(Q(animal__owner=user) | Q(animal__lote__owner=user))
        weighings_qs = weighings_qs.filter(Q(animal__owner=user) | Q(animal__lote__owner=user))

    return {
        'animals': animals_qs,
        'lots': lots_qs,
        'costs': costs_qs,
        'feeding': feeding_qs,
        'treatments': treatments_qs,
        'weighings': weighings_qs,
    }


@api_view(['GET'])
@permission_classes([IsAuthenticated, IsProductionStaff])
def executive_summary_report(request):
    """
    Retorna un reporte ejecutivo consolidado de la producción ganadera.
    """
    qs = _scoped_querysets(request.user)
    animals_qs = qs['animals']
    lots_qs = qs['lots']
    costs_qs = qs['costs']

    total_animals = animals_qs.count()
    active_qs = animals_qs.filter(estado='ACTIVO')
    active_animals = active_qs.count()
    total_lots = lots_qs.count()

    total_expenses = costs_qs.aggregate(total=Sum('monto'))['total'] or 0.0
    avg_weight = active_qs.annotate(
        current_weight=Coalesce(Subquery(_latest_weighing_subquery()), 'peso_entrada', output_field=DecimalField())
    ).aggregate(avg=Avg('current_weight'))['avg'] or 0.0

    return Response({
        'summary': {
            'total_animals': total_animals,
            'active_animals': active_animals,
            'total_lots': total_lots,
            'avg_weight': round(float(avg_weight), 2),
            'total_expenses': round(float(total_expenses), 2),
        }
    })


class FinancialSummaryView(APIView):
    """
    GET /api/reports/financial-summary/?month=MM&year=YYYY&price_per_kg=15.50
    Soporta month=0 para acumulado anual. Calcula costos, alimentación, sanidad,
    inversión en compra, valor estimado del ganado activo, balance neto y ROI %.
    """
    permission_classes = [IsAuthenticated, IsProductionStaff]
    DEFAULT_PRICE_PER_KG = Decimal('15.50')

    def get(self, request):
        now = timezone.localdate()
        try:
            month = int(request.query_params.get('month', now.month))
            year = int(request.query_params.get('year', now.year))
            if not (0 <= month <= 12) or not (2000 <= year <= 2100):
                return Response(
                    {'detail': 'Parámetros month (0-12) y year (2000-2100) inválidos.'},
                    status=http_status.HTTP_400_BAD_REQUEST,
                )
        except (TypeError, ValueError):
            return Response(
                {'detail': 'Los parámetros month y year deben ser enteros válidos.'},
                status=http_status.HTTP_400_BAD_REQUEST,
            )

        raw_price = request.query_params.get('price_per_kg')
        try:
            price_per_kg = Decimal(str(raw_price)) if raw_price is not None else self.DEFAULT_PRICE_PER_KG
            if price_per_kg <= 0:
                price_per_kg = self.DEFAULT_PRICE_PER_KG
        except (InvalidOperation, ValueError):
            price_per_kg = self.DEFAULT_PRICE_PER_KG

        import calendar
        from datetime import date

        qs = _scoped_querysets(request.user)
        date_filter = {'fecha__year': year}
        if month > 0:
            date_filter['fecha__month'] = month
            end_of_period = date(year, month, calendar.monthrange(year, month)[1])
        else:
            end_of_period = date(year, 12, 31)

        costs_qs = qs['costs'].filter(**date_filter)
        feeding_qs = qs['feeding'].filter(**date_filter)
        treatments_qs = qs['treatments'].filter(**date_filter)
        active_animals_qs = qs['animals'].filter(
            estado__in=['ACTIVO', 'ALIVE'],
            fecha_entrada__lte=end_of_period,
        )

        cost_agg = costs_qs.aggregate(
            total_costos=Coalesce(Sum('monto'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2)),
            cost_count=Count('id'),
        )
        feeding_agg = feeding_qs.aggregate(
            total=Coalesce(Sum('costo_total'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2)),
            count=Count('id'),
        )
        treatment_agg = treatments_qs.aggregate(
            total=Coalesce(Sum('costo_tratamiento'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2)),
            count=Count('id'),
        )

        animal_agg = active_animals_qs.annotate(
            current_weight=Coalesce(
                Subquery(_latest_weighing_subquery()),
                F('peso_entrada'),
                output_field=DecimalField(max_digits=10, decimal_places=2),
            )
        ).aggregate(
            total_weight=Coalesce(Sum('current_weight'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=14, decimal_places=2)),
            inversion_compra=Coalesce(Sum('precio_compra'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=14, decimal_places=2)),
            active_animals_count=Count('id'),
        )

        # Desglose de costos por categoría (CostRecord + Alimentación + Sanidad)
        breakdown_rows = (
            costs_qs.values('categoria__nombre')
            .annotate(total=Coalesce(Sum('monto'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2)))
            .order_by('-total')
        )
        cost_breakdown = [
            {
                'label': row['categoria__nombre'] or 'General',
                'total': Decimal(row['total']).quantize(Decimal('0.01')),
            }
            for row in breakdown_rows
            if Decimal(row['total']) > 0
        ]

        costo_alimentacion = Decimal(feeding_agg['total']).quantize(Decimal('0.01'))
        costo_sanidad = Decimal(treatment_agg['total']).quantize(Decimal('0.01'))
        if costo_alimentacion > 0:
            cost_breakdown.append({'label': 'Alimentación (Raciones)', 'total': costo_alimentacion})
        if costo_sanidad > 0:
            cost_breakdown.append({'label': 'Sanidad (Tratamientos)', 'total': costo_sanidad})

        total_costos_directos = Decimal(cost_agg['total_costos']).quantize(Decimal('0.01'))
        total_costos = (total_costos_directos + costo_alimentacion + costo_sanidad).quantize(Decimal('0.01'))
        inversion_compra = Decimal(animal_agg['inversion_compra']).quantize(Decimal('0.01'))
        inversion_total = (inversion_compra + total_costos).quantize(Decimal('0.01'))

        total_weight = Decimal(animal_agg['total_weight'])
        valor_ganado = (total_weight * price_per_kg).quantize(Decimal('0.01'))
        balance_neto = (valor_ganado - total_costos).quantize(Decimal('0.01'))

        if inversion_total > 0:
            roi_percent = (((valor_ganado - inversion_total) / inversion_total) * Decimal('100')).quantize(Decimal('0.01'))
        else:
            roi_percent = Decimal('0.00')

        has_costs = (cost_agg['cost_count'] + feeding_agg['count'] + treatment_agg['count']) > 0

        payload = {
            'month': month,
            'year': year,
            'precio_promedio_kg': price_per_kg.quantize(Decimal('0.01')),
            'total_costos': total_costos,
            'costo_alimentacion': costo_alimentacion,
            'costo_sanidad': costo_sanidad,
            'inversion_compra': inversion_compra,
            'inversion_total': inversion_total,
            'valor_ganado': valor_ganado,
            'balance_neto': balance_neto,
            'roi_percent': roi_percent,
            'status': 'GANANCIA' if balance_neto >= 0 else 'PERDIDA',
            'has_costs': has_costs,
            'active_animals_count': animal_agg['active_animals_count'],
            'cost_breakdown': cost_breakdown,
        }
        serializer = FinancialSummarySerializer(payload)
        return Response(serializer.data)


class LotWeightsReportView(APIView):
    """
    GET /api/reports/lot-weights/
    Agrupa por lote activo y calcula peso promedio y cantidad de animales activos.
    """
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get(self, request):
        qs = _scoped_querysets(request.user)
        lots_qs = qs['lots'].filter(estado='ACTIVO')
        animals_qs = qs['animals'].filter(lote__estado='ACTIVO', estado__in=['ACTIVO', 'ALIVE'])

        grouped = (
            animals_qs.annotate(
                current_weight=Coalesce(
                    Subquery(_latest_weighing_subquery()),
                    F('peso_entrada'),
                    output_field=DecimalField(max_digits=10, decimal_places=2),
                )
            )
            .values('lote_id', 'lote__nombre', 'lote__codigo')
            .annotate(
                cantidad_animales=Count('id'),
                peso_promedio=Avg('current_weight'),
            )
            .order_by('-peso_promedio')
        )

        stats_by_lot = {row['lote_id']: row for row in grouped}
        results = []
        for lot in lots_qs.order_by('codigo'):
            row = stats_by_lot.get(lot.id)
            avg_val = Decimal(str(row['peso_promedio'])).quantize(Decimal('0.01')) if row and row['peso_promedio'] is not None else Decimal('0.00')
            count_val = row['cantidad_animales'] if row else 0
            results.append({
                'lote': lot.nombre,
                'codigo': lot.codigo,
                'peso_promedio': avg_val,
                'cantidad_animales': count_val,
            })

        results.sort(key=lambda x: x['peso_promedio'], reverse=True)
        serializer = LotWeightReportSerializer(results, many=True)
        return Response(serializer.data)


class ZootechnicalReportView(APIView):
    """
    GET /api/reports/zootechnical/
    Retorna:
    - Evolución mensual de GMD promedio vs Meta GMD.
    - Índice de Conversión Alimenticia (ICA) por lote activo.
    - Top 5 mejores y Top 5 animales rezagados según su última GMD.
    """
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get(self, request):
        qs = _scoped_querysets(request.user)
        weighings_qs = qs['weighings'].filter(gmd__isnull=False)
        lots_qs = qs['lots'].filter(estado='ACTIVO').order_by('codigo')
        feeding_qs = qs['feeding']
        active_animals_qs = qs['animals'].filter(estado__in=['ACTIVO', 'ALIVE'])

        # 1. Tendencia GMD por mes
        trend_rows = (
            weighings_qs.annotate(mes=TruncMonth('fecha'))
            .values('mes')
            .annotate(
                gmd_promedio=Avg('gmd'),
                meta_gmd=Avg('meta_gmd'),
            )
            .order_by('mes')
        )
        gmd_trend = [
            {
                'periodo': row['mes'].strftime('%Y-%m') if row['mes'] else 'N/A',
                'gmd_promedio': Decimal(str(row['gmd_promedio'] or 0)).quantize(Decimal('0.001')),
                'meta_gmd': Decimal(str(row['meta_gmd'] or 1)).quantize(Decimal('0.001')),
            }
            for row in trend_rows
        ]

        # 2. Conversión Alimenticia (ICA) por lote activo
        feed_by_lot = {
            r['lote_id']: r
            for r in feeding_qs.filter(lote__estado='ACTIVO')
            .values('lote_id')
            .annotate(
                consumo_kg=Coalesce(Sum('consumo_total'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2)),
                costo_alimentacion=Coalesce(Sum('costo_total'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2)),
            )
        }
        gain_by_lot = {
            r['animal__lote_id']: r['ganancia_kg']
            for r in qs['weighings']
            .filter(animal__lote__estado='ACTIVO', ganancia_peso__isnull=False)
            .values('animal__lote_id')
            .annotate(
                ganancia_kg=Coalesce(Sum('ganancia_peso'), Value(Decimal('0.00')), output_field=DecimalField(max_digits=12, decimal_places=2))
            )
        }

        lot_ica = []
        for lot in lots_qs:
            f_row = feed_by_lot.get(lot.id, {})
            consumo_kg = Decimal(f_row.get('consumo_kg') or 0).quantize(Decimal('0.01'))
            costo_alim = Decimal(f_row.get('costo_alimentacion') or 0).quantize(Decimal('0.01'))
            ganancia_kg = Decimal(gain_by_lot.get(lot.id) or 0).quantize(Decimal('0.01'))
            ica = (consumo_kg / ganancia_kg).quantize(Decimal('0.01')) if ganancia_kg > 0 and consumo_kg > 0 else None
            lot_ica.append({
                'codigo': lot.codigo,
                'lote': lot.nombre,
                'consumo_kg': consumo_kg,
                'ganancia_kg': ganancia_kg,
                'ica': ica,
                'costo_alimentacion': costo_alim,
            })

        # 3. Top 5 mejores y Top 5 rezagados según última GMD
        ranked_animals = list(
            active_animals_qs.annotate(
                latest_gmd=Subquery(_latest_weighing_subquery('gmd')),
                latest_weight=Coalesce(
                    Subquery(_latest_weighing_subquery('peso_actual')),
                    F('peso_entrada'),
                    output_field=DecimalField(max_digits=8, decimal_places=2),
                ),
            )
            .filter(latest_gmd__isnull=False)
            .select_related('lote')
            .order_by('-latest_gmd')
        )

        def _serialize_animal(a):
            return {
                'arete': a.arete,
                'raza': a.raza,
                'lote': a.lote.nombre if a.lote else 'Sin Lote',
                'peso_actual': Decimal(str(a.latest_weight or 0)).quantize(Decimal('0.01')),
                'gmd': Decimal(str(a.latest_gmd or 0)).quantize(Decimal('0.001')),
            }

        top_animals = [_serialize_animal(a) for a in ranked_animals[:5]]
        lagging_animals = [_serialize_animal(a) for a in reversed(ranked_animals[-5:])] if len(ranked_animals) > 5 else [_serialize_animal(a) for a in reversed(ranked_animals)]

        serializer = ZootechnicalReportSerializer({
            'gmd_trend': gmd_trend,
            'lot_ica': lot_ica,
            'top_animals': top_animals,
            'lagging_animals': lagging_animals,
        })
        return Response(serializer.data)


class HealthAndPasturesReportView(APIView):
    """
    GET /api/reports/health-pastures/
    Retorna semáforo sanitario (apto para faeno vs retiro) y ocupación vs capacidad
    geoespacial de los lotes activos.
    """
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get(self, request):
        today = timezone.localdate()
        qs = _scoped_querysets(request.user)
        active_animals_qs = qs['animals'].filter(estado__in=['ACTIVO', 'ALIVE'])
        active_count = active_animals_qs.count()

        active_withdrawals = (
            qs['treatments']
            .filter(animal__estado__in=['ACTIVO', 'ALIVE'], fecha_apta_faeno__gt=today)
            .select_related('animal', 'animal__lote', 'producto')
            .order_by('fecha_apta_faeno')
        )

        # Un registro por animal tomando la fecha de liberación más lejana
        by_animal = {}
        for tr in active_withdrawals:
            existing = by_animal.get(tr.animal_id)
            if not existing or tr.fecha_apta_faeno > existing.fecha_apta_faeno:
                by_animal[tr.animal_id] = tr

        withdrawal_animals = [
            {
                'arete': tr.animal.arete,
                'lote': tr.animal.lote.nombre if tr.animal.lote else 'Sin Lote',
                'producto': tr.producto.nombre,
                'fecha_tratamiento': tr.fecha,
                'fecha_apta_faeno': tr.fecha_apta_faeno,
                'dias_restantes': max(0, (tr.fecha_apta_faeno - today).days),
            }
            for tr in by_animal.values()
        ]
        en_retiro_count = len(withdrawal_animals)
        aptos_count = max(0, active_count - en_retiro_count)
        enfermos_count = (
            qs['treatments']
            .filter(animal__estado__in=['ACTIVO', 'ALIVE'])
            .filter(
                Q(en_cuarentena=True) & (Q(fecha_fin_cuarentena__isnull=True) | Q(fecha_fin_cuarentena__gte=today))
                | Q(estado='EN_CURSO') & (Q(fecha_fin_tratamiento__isnull=True) | Q(fecha_fin_tratamiento__gt=today))
            )
            .values('animal_id')
            .distinct()
            .count()
        )
        muertos_count = qs['animals'].filter(estado__in=['MUERTO', 'DEAD']).count()

        # Ocupación vs Capacidad Geoespacial (lotes activos, planificados o con polígono)
        lots_qs = (
            qs['lots']
            .filter(Q(estado__in=['ACTIVO', 'PLANIFICADO']) | Q(polygon__isnull=False))
            .annotate(
                animales_activos=Count('animales', filter=Q(animales__estado__in=['ACTIVO', 'ALIVE']))
            )
            .order_by('codigo')
        )

        pasture_occupancy = []
        for lot in lots_qs:
            area_ha = Decimal(str(lot.get_area_hectares() or 0)).quantize(Decimal('0.01'))
            capacity = Decimal(str(lot.get_cattle_capacity() or 0)).quantize(Decimal('0.01'))
            count_anim = lot.animales_activos or 0
            occ_pct = (
                (Decimal(count_anim) / capacity * Decimal('100')).quantize(Decimal('0.1'))
                if capacity > 0
                else Decimal('0.0')
            )
            pasture_occupancy.append({
                'lot_id': lot.id,
                'codigo': lot.codigo,
                'lote': lot.nombre,
                'estado': lot.estado,
                'area_hectares': area_ha,
                'cattle_capacity': capacity,
                'cantidad_animales': count_anim,
                'ocupacion_pct': occ_pct,
            })

        pasture_occupancy.sort(key=lambda x: (x['area_hectares'] <= 0, x['codigo']))

        serializer = HealthAndPasturesReportSerializer({
            'active_animals_count': active_count,
            'aptos_count': aptos_count,
            'en_retiro_count': en_retiro_count,
            'enfermos_count': enfermos_count,
            'muertos_count': muertos_count,
            'withdrawal_animals': withdrawal_animals,
            'pasture_occupancy': pasture_occupancy,
        })
        return Response(serializer.data)
