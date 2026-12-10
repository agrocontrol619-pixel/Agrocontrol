from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Lot
from .serializers import LotSerializer

class LotViewSet(viewsets.ModelViewSet):
    queryset = Lot.objects.all().order_by('-created_at')
    serializer_class = LotSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        if is_ganadero_user(self.request.user):
            queryset = queryset.filter(owner=self.request.user)
        estado = self.request.query_params.get('estado')
        if estado:
            queryset = queryset.filter(estado=estado)
        return queryset

    def perform_create(self, serializer):
        farm = self.request.user.farms.first() if hasattr(self.request.user, 'farms') else None
        serializer.save(owner=self.request.user, farm=farm)

    @action(detail=True, methods=['get'])
    def stats(self, request, pk=None):
        """
        Devuelve estadísticas completas del lote usando agregaciones y cálculos:
        - Total de animales
        - Cantidad de animales Vivos (ALIVE / ACTIVO), Vendidos (SOLD) y Muertos (DEAD)
        - Peso total y Peso promedio del lote
        - GMD promedio
        - Costo total acumulado del lote (Compra + Alimentación + Sanidad + Costos directos)
        - Lista completa de animales para gestión de estado
        """
        lot = self.get_object()
        animales = lot.animales.all().prefetch_related('pesajes')
        total_animales = animales.count()

        vivos_count = animales.filter(estado__in=['ACTIVO', 'ALIVE', 'VIVO']).count()
        vendidos_count = animales.filter(estado__in=['VENDIDO', 'SOLD']).count()
        muertos_count = animales.filter(estado__in=['MUERTO', 'DEAD']).count()

        pesos_actuales = []
        gmd_list = []
        costo_compra_animales = 0.0
        animales_data = []

        for a in animales:
            costo_compra_animales += float(a.precio_compra or 0)
            ultimo = a.pesajes.order_by('-fecha', '-id').first()
            if ultimo:
                peso = float(ultimo.peso_actual)
                gmd = float(ultimo.gmd) if ultimo.gmd is not None else 0.0
            else:
                peso = float(a.peso_entrada)
                gmd = 0.0

            if a.estado in ['ACTIVO', 'ALIVE', 'VIVO']:
                pesos_actuales.append(peso)
                if gmd > 0:
                    gmd_list.append(gmd)

            # Normalizar estado
            st = 'ALIVE' if a.estado in ['ACTIVO', 'ALIVE', 'VIVO'] else ('SOLD' if a.estado in ['VENDIDO', 'SOLD'] else 'DEAD')

            animales_data.append({
                'id': a.id,
                'arete': a.arete,
                'raza': a.raza,
                'peso_actual': round(peso, 2),
                'gmd_actual': round(gmd, 3),
                'estado': a.estado,
                'status': st,
                'fecha_entrada': str(a.fecha_entrada),
            })

        peso_total = sum(pesos_actuales) if pesos_actuales else 0.0
        peso_promedio = (peso_total / vivos_count) if vivos_count > 0 else 0.0
        gmd_promedio = (sum(gmd_list) / len(gmd_list)) if gmd_list else 0.0

        # Costos de alimentación del lote
        from feeding.models import FeedingRecord
        feeding_records = FeedingRecord.objects.filter(lote=lot).select_related('dieta')
        costo_alimentacion = sum(
            float(f.consumo_total or 0) * float(f.dieta.costo_por_kg if f.dieta else 0)
            for f in feeding_records
        )

        # Costos veterinarios de los animales del lote
        from veterinary.models import Treatment
        vet_records = Treatment.objects.filter(animal__lote=lot)
        costo_sanidad = sum(float(t.costo_tratamiento or 0) for t in vet_records)

        # Costos adicionales específicos asignados al lote
        from costs.models import CostRecord
        costos_adicionales = CostRecord.objects.filter(lote=lot)
        costo_directo_lote = sum(float(c.monto or 0) for c in costos_adicionales)

        costo_total_acumulado = (
            costo_compra_animales + costo_alimentacion + costo_sanidad + costo_directo_lote
        )

        return Response({
            'lote': {
                'id': lot.id,
                'codigo': lot.codigo,
                'nombre': lot.nombre,
                'fecha_inicio': str(lot.fecha_inicio) if lot.fecha_inicio else None,
                'fecha_estimada_fin': str(lot.fecha_estimada_fin) if lot.fecha_estimada_fin else None,
                'estado': lot.estado,
                'corral': lot.corral,
                'observaciones': lot.observaciones,
                'polygon': lot.polygon,
                'stocking_rate': float(lot.stocking_rate or 1.5),
                'area_hectares': lot.get_area_hectares(),
                'cattle_capacity': lot.get_cattle_capacity(),
                'design_recommendations': lot.get_design_recommendations(),
            },
            'stats': {
                'total_animales': total_animales,
                'vivos': vivos_count,
                'vendidos': vendidos_count,
                'muertos': muertos_count,
                'peso_total': round(peso_total, 2),
                'peso_promedio': round(peso_promedio, 2),
                'gmd_promedio': round(gmd_promedio, 3),
                'costo_total_acumulado': round(costo_total_acumulado, 2),
                'desglose_costos': {
                    'compra_animales': round(costo_compra_animales, 2),
                    'alimentacion': round(costo_alimentacion, 2),
                    'sanidad': round(costo_sanidad, 2),
                    'directos_lote': round(costo_directo_lote, 2),
                }
            },
            'animales': animales_data,
        })

    @action(detail=False, methods=['get'])
    def weighing_summary(self, request):
        """
        Devuelve cada lote con totales calculados para el módulo de pesajes:
        - cantidad de animales activos
        - peso total acumulado del lote
        - peso promedio
        - GMD promedio del lote
        """
        lots = self.get_queryset()
        summary = []

        for lot in lots:
            animales = lot.animales.filter(estado='ACTIVO').prefetch_related('pesajes')
            total_animales = animales.count()

            pesos_actuales = []
            gmd_list = []

            for a in animales:
                ultimo = a.pesajes.order_by('-fecha', '-id').first()
                if ultimo:
                    pesos_actuales.append(float(ultimo.peso_actual))
                    if ultimo.gmd is not None:
                        gmd_list.append(float(ultimo.gmd))
                else:
                    pesos_actuales.append(float(a.peso_entrada))

            total_weight = sum(pesos_actuales) if pesos_actuales else 0.0
            avg_weight = (total_weight / total_animales) if total_animales > 0 else 0.0
            avg_gmd = (sum(gmd_list) / len(gmd_list)) if gmd_list else 0.0

            summary.append({
                'id': lot.id,
                'codigo': lot.codigo,
                'nombre': lot.nombre,
                'estado': lot.estado,
                'corral': lot.corral,
                'total_animales': total_animales,
                'total_weight': round(total_weight, 2),
                'avg_weight': round(avg_weight, 2),
                'avg_gmd': round(avg_gmd, 3),
            })

        return Response(summary)

    @action(detail=True, methods=['get'])
    def weighing_detail(self, request, pk=None):
        """
        Devuelve el detalle de pesajes de un lote específico con sus animales y rankings:
        - Datos del lote y métricas globales
        - Animales activos con último peso, peso anterior, GMD y tendencia
        - Top 3 mejores animales (mayor GMD / mayor ganancia)
        - Top 3 animales con bajo peso / menor ganancia
        """
        lot = self.get_object()
        animales = lot.animales.filter(estado='ACTIVO').prefetch_related('pesajes')
        total_animales = animales.count()

        animales_data = []
        pesos_actuales = []
        gmd_list = []

        for a in animales:
            pesajes = list(a.pesajes.order_by('-fecha', '-id'))
            ultimo = pesajes[0] if len(pesajes) > 0 else None
            penultimo = pesajes[1] if len(pesajes) > 1 else None

            if ultimo:
                peso_actual = float(ultimo.peso_actual)
                fecha_ultimo_pesaje = str(ultimo.fecha)
                peso_anterior = float(ultimo.peso_anterior) if ultimo.peso_anterior else float(a.peso_entrada)
                gmd_actual = float(ultimo.gmd) if ultimo.gmd is not None else 0.0
                ganancia_reciente = float(ultimo.ganancia_peso) if ultimo.ganancia_peso is not None else (peso_actual - peso_anterior)
            else:
                peso_actual = float(a.peso_entrada)
                fecha_ultimo_pesaje = str(a.fecha_entrada)
                peso_anterior = None
                gmd_actual = 0.0
                ganancia_reciente = 0.0

            ganancia_total = peso_actual - float(a.peso_entrada)

            if peso_anterior is not None:
                if peso_actual > peso_anterior:
                    tendencia = 'UP'
                elif peso_actual < peso_anterior:
                    tendencia = 'DOWN'
                else:
                    tendencia = 'EQUAL'
            else:
                tendencia = 'EQUAL'

            pesos_actuales.append(peso_actual)
            if gmd_actual > 0:
                gmd_list.append(gmd_actual)

            animales_data.append({
                'id': a.id,
                'arete': a.arete,
                'raza': a.raza,
                'peso_entrada': float(a.peso_entrada),
                'ultimo_peso': round(peso_actual, 2),
                'peso_anterior': round(peso_anterior, 2) if peso_anterior is not None else None,
                'fecha_ultimo_pesaje': fecha_ultimo_pesaje,
                'ganancia_reciente': round(ganancia_reciente, 2),
                'ganancia_total': round(ganancia_total, 2),
                'gmd_actual': round(gmd_actual, 3),
                'tendencia': tendencia,
            })

        total_weight = sum(pesos_actuales) if pesos_actuales else 0.0
        avg_weight = (total_weight / total_animales) if total_animales > 0 else 0.0
        avg_gmd = (sum(gmd_list) / len(gmd_list)) if gmd_list else 0.0

        # Rankings
        # Top 3 mejores: ordenar por gmd_actual desc, luego ganancia_total desc
        top_mejores = sorted(animales_data, key=lambda x: (x['gmd_actual'], x['ganancia_total']), reverse=True)[:3]
        # Top 3 bajo peso/rendimiento: ordenar por ultimo_peso asc o gmd_actual asc
        top_bajo_peso = sorted(animales_data, key=lambda x: (x['ultimo_peso'], x['gmd_actual']))[:3]

        return Response({
            'lote': {
                'id': lot.id,
                'codigo': lot.codigo,
                'nombre': lot.nombre,
                'estado': lot.estado,
                'corral': lot.corral,
                'total_animales': total_animales,
                'total_weight': round(total_weight, 2),
                'avg_weight': round(avg_weight, 2),
                'avg_gmd': round(avg_gmd, 3),
            },
            'animales': animales_data,
            'top_mejores': top_mejores,
            'top_bajo_peso': top_bajo_peso,
        })

    @action(detail=True, methods=['post'])
    def bulk_create_animals(self, request, pk=None):
        """
        Registra de forma masiva múltiples animales en el lote dentro de una transacción atómica.
        Recibe: cantidad, peso_promedio, raza, sexo, prefijo_arete (opcional).
        """
        from decimal import Decimal, InvalidOperation
        from django.db import transaction
        from django.utils import timezone
        from livestock.models import Animal

        lot = self.get_object()

        try:
            cantidad = int(request.data.get('cantidad', 0))
        except (TypeError, ValueError):
            return Response({'error': 'La cantidad debe ser un número entero válido.'}, status=status.HTTP_400_BAD_REQUEST)

        if cantidad < 1 or cantidad > 500:
            return Response({'error': 'La cantidad debe estar entre 1 y 500 animales.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            peso_promedio = Decimal(str(request.data.get('peso_promedio', '')))
        except (InvalidOperation, ValueError):
            return Response({'error': 'El peso promedio debe ser un número decimal válido.'}, status=status.HTTP_400_BAD_REQUEST)

        if peso_promedio <= 0:
            return Response({'error': 'El peso promedio debe ser mayor a 0 kg.'}, status=status.HTTP_400_BAD_REQUEST)

        raza = (request.data.get('raza') or '').strip()
        if not raza:
            return Response({'error': 'La raza es obligatoria.'}, status=status.HTTP_400_BAD_REQUEST)

        sexo_raw = (request.data.get('sexo') or 'MACHO').strip().upper()
        sexo = sexo_raw if sexo_raw in ['MACHO', 'HEMBRA'] else 'MACHO'

        prefijo = (request.data.get('prefijo_arete') or '').strip()
        if not prefijo:
            prefijo = f"{lot.codigo}-"

        indice_masa = str(request.data.get('indice_masa') or '').strip()
        origen_texto = f"Carga Masiva (Índice masa: {indice_masa})" if indice_masa else "Carga Masiva"

        today = timezone.localdate()
        owner = lot.owner or request.user

        with transaction.atomic():
            existing_aretes = set(
                Animal.objects.filter(arete__startswith=prefijo).values_list('arete', flat=True)
            )
            created_animals = []
            seq = 1
            for _ in range(cantidad):
                while True:
                    candidate = f"{prefijo}{seq:03d}"
                    seq += 1
                    if candidate not in existing_aretes and not Animal.objects.filter(arete=candidate).exists():
                        existing_aretes.add(candidate)
                        break

                animal = Animal.objects.create(
                    arete=candidate,
                    raza=raza,
                    sexo=sexo,
                    edad_meses=18,
                    peso_entrada=peso_promedio,
                    fecha_entrada=today,
                    origen=origen_texto,
                    precio_compra=Decimal('0.00'),
                    estado='ACTIVO',
                    lote=lot,
                    owner=owner,
                )
                created_animals.append({
                    'id': animal.id,
                    'arete': animal.arete,
                    'raza': animal.raza,
                    'sexo': animal.sexo,
                    'peso_entrada': float(animal.peso_entrada),
                })

        return Response({
            'message': f'Se han registrado {cantidad} animales exitosamente',
            'cantidad': cantidad,
            'aretes': [a['arete'] for a in created_animals],
            'animales': created_animals,
        }, status=status.HTTP_201_CREATED)
