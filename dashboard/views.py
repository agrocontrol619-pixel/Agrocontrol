from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from rest_framework.response import Response
from django.db.models import Avg, Sum, Count, OuterRef, Subquery, DecimalField, Q
from django.db.models.functions import Coalesce
from django.utils import timezone

from livestock.models import Animal
from lots.models import Lot
from weighing.models import Weighing
from feeding.models import FeedingRecord
from veterinary.models import Treatment
from costs.models import CostRecord

class DashboardStatsView(APIView):
    """
    APIView que consolida y agrega los KPIs y métricas operativas
    del sistema en tiempo real.
    """
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get(self, request, *args, **kwargs):
        user = request.user
        ganadero = is_ganadero_user(user)

        active_animals = Animal.objects.filter(estado__in=['ACTIVO', 'ALIVE'])
        active_lots = Lot.objects.filter(estado='ACTIVO')
        weighings_qs = Weighing.objects.filter(animal__estado__in=['ACTIVO', 'ALIVE'])
        feeding_qs = FeedingRecord.objects.all()
        costs_qs = CostRecord.objects.all()
        treatments_qs = Treatment.objects.filter(animal__estado__in=['ACTIVO', 'ALIVE'])

        if ganadero:
            active_animals = active_animals.filter(Q(owner=user) | Q(lote__owner=user))
            active_lots = active_lots.filter(owner=user)
            weighings_qs = weighings_qs.filter(Q(animal__owner=user) | Q(animal__lote__owner=user))
            feeding_qs = feeding_qs.filter(lote__owner=user)
            costs_qs = costs_qs.filter(Q(owner=user) | Q(lote__owner=user) | Q(animal__owner=user) | Q(animal__lote__owner=user))
            treatments_qs = treatments_qs.filter(Q(animal__owner=user) | Q(animal__lote__owner=user))

        total_animals = active_animals.count()
        total_lots = active_lots.count()

        # 1. Peso promedio actual:
        # Se toma el peso del último pesaje registrado de cada animal activo;
        # si no tiene pesajes aún, se toma su peso_entrada inicial.
        latest_weighing = (
            Weighing.objects.filter(animal=OuterRef('pk'))
            .order_by('-fecha', '-id')
            .values('peso_actual')[:1]
        )
        animals_with_current_weight = active_animals.annotate(
            current_weight=Coalesce(
                Subquery(latest_weighing),
                'peso_entrada',
                output_field=DecimalField()
            )
        )
        avg_weight = animals_with_current_weight.aggregate(avg=Avg('current_weight'))['avg'] or 0.0

        # 2. GMD (Ganancia Media Diaria) promedio
        avg_gmd = weighings_qs.filter(gmd__isnull=False).aggregate(avg=Avg('gmd'))['avg'] or 0.0

        # 3. Consumo de alimento del último día registrado
        latest_feed_date = (
            feeding_qs.order_by('-fecha')
            .values_list('fecha', flat=True)
            .first()
        )
        if latest_feed_date:
            last_day_feeding = (
                feeding_qs.filter(fecha=latest_feed_date)
                .aggregate(total=Sum('consumo_total'))['total'] or 0.0
            )
        else:
            last_day_feeding = 0.0

        # 4. Costo total acumulado
        total_costs = costs_qs.aggregate(total=Sum('monto'))['total'] or 0.0

        # 5. Sanidad y Alertas de Periodo de Retiro
        today = timezone.now().date()
        treatments_in_withdrawal = treatments_qs.filter(fecha_apta_faeno__gt=today)
        sanitary_alerts = treatments_in_withdrawal.count()
        animals_in_withdrawal = treatments_in_withdrawal.values('animal').distinct().count()

        # 6. Capacidad Total Instalada (suma de capacidades de los lotes)
        all_lots_qs = Lot.objects.filter(owner=user) if ganadero else Lot.objects.all()
        total_cattle_capacity = round(sum(l.get_cattle_capacity() for l in all_lots_qs), 2)

        return Response({
            'total_animals': total_animals,
            'total_lots': total_lots,
            'avg_weight': round(float(avg_weight), 2),
            'avg_gmd': round(float(avg_gmd), 3),
            'last_day_feeding': round(float(last_day_feeding), 2),
            'total_costs': round(float(total_costs), 2),
            'sanitary_alerts': sanitary_alerts,
            'animals_in_withdrawal': animals_in_withdrawal,
            'total_cattle_capacity': total_cattle_capacity,
        })

dashboard_stats = DashboardStatsView.as_view()
