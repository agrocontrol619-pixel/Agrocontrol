from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from django.db import models
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from .models import VeterinaryProduct, Treatment, TreatmentDose
from .serializers import VeterinaryProductSerializer, TreatmentSerializer, TreatmentDoseSerializer

class VeterinaryProductViewSet(viewsets.ModelViewSet):
    queryset = VeterinaryProduct.objects.all().order_by('nombre')
    serializer_class = VeterinaryProductSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]


class NotificationsView(APIView):
    """
    Endpoint dinámico de notificaciones clínicas y de inventario (/api/notifications/).
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        today = timezone.now().date()
        notifications = []

        # 1. Alertas de período de retiro que finalizan hoy o en los próximos 3 días
        upcoming_end = Treatment.objects.filter(
            animal__estado__in=['ACTIVO', 'ALIVE'],
            fecha_apta_faeno__gte=today,
            fecha_apta_faeno__lte=today + timedelta(days=3)
        ).select_related('animal', 'producto')

        for t in upcoming_end:
            if t.fecha_apta_faeno == today:
                notifications.append({
                    'id': f'retiro-hoy-{t.id}',
                    'type': 'success',
                    'title': 'Período de retiro completado',
                    'message': f"El animal {t.animal.arete} completó su período de retiro hoy ({t.producto.nombre}).",
                    'date': str(t.fecha_apta_faeno),
                })
            else:
                days_left = (t.fecha_apta_faeno - today).days
                notifications.append({
                    'id': f'retiro-prox-{t.id}',
                    'type': 'warning',
                    'title': 'Retiro próximo a finalizar',
                    'message': f"El animal {t.animal.arete} finaliza su retiro en {days_left} día(s) ({t.producto.nombre}).",
                    'date': str(t.fecha_apta_faeno),
                })

        # 2. Alertas de animales actualmente en retiro
        active_withdrawals = Treatment.objects.filter(
            animal__estado__in=['ACTIVO', 'ALIVE'],
            fecha_apta_faeno__gt=today + timedelta(days=3)
        ).select_related('animal', 'producto')[:5]
        for t in active_withdrawals:
            notifications.append({
                'id': f'tratamiento-activo-{t.id}',
                'type': 'info',
                'title': 'Tratamiento en curso',
                'message': f"Animal {t.animal.arete} en seguimiento por {t.diagnostico} (apto el {t.fecha_apta_faeno}).",
                'date': str(t.fecha),
            })

        # 3. Alertas de stock bajo en inventario médico
        low_stock_products = VeterinaryProduct.objects.all()
        for prod in low_stock_products:
            max_s = float(prod.stock_maximo or 100)
            curr_s = float(prod.stock_actual or 0)
            min_s = float(prod.stock_minimo or 20)
            pct = round((curr_s / max_s) * 100) if max_s > 0 else 0
            if curr_s <= min_s or pct <= 20:
                notifications.append({
                    'id': f'stock-bajo-{prod.id}',
                    'type': 'danger',
                    'title': 'Stock médico crítico',
                    'message': f"Stock de {prod.nombre} al {pct}% ({int(curr_s)} {prod.unidad} restantes).",
                    'date': str(today),
                })

        return Response({
            'count': len(notifications),
            'notifications': notifications,
        })

class TreatmentViewSet(viewsets.ModelViewSet):
    queryset = Treatment.objects.all().select_related('animal', 'animal__lote', 'producto').prefetch_related('dosis_aplicadas', 'dosis_aplicadas__medicamento').order_by('-fecha', '-id')
    serializer_class = TreatmentSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def perform_create(self, serializer):
        treatment = serializer.save()
        if not treatment.dosis_aplicadas.exists():
            TreatmentDose.objects.create(
                tratamiento=treatment,
                medicamento=treatment.producto,
                medicamento_nombre=treatment.producto.nombre if treatment.producto else '',
                dosis_aplicada=treatment.dosis,
                fecha_aplicacion=treatment.fecha_inicio or treatment.fecha,
                notas=treatment.observaciones or 'Dosis inicial del tratamiento',
            )

    @action(detail=True, methods=['post'])
    def add_dose(self, request, pk=None):
        """Agrega una nueva dosis/aplicación a un tratamiento existente y recalcula la fecha de retiro."""
        from datetime import date

        treatment = self.get_object()
        medicamento_nombre = (request.data.get('medicamento_nombre') or request.data.get('medicamento_texto') or '').strip()
        dosis_aplicada = (request.data.get('dosis_aplicada') or '').strip()
        fecha_raw = request.data.get('fecha_aplicacion')
        notas = (request.data.get('notas') or '').strip()
        medicamento_id = request.data.get('medicamento') or request.data.get('producto')

        medicamento_obj = None
        if medicamento_id and str(medicamento_id).isdigit():
            medicamento_obj = VeterinaryProduct.objects.filter(pk=int(medicamento_id)).first()
            if medicamento_obj and not medicamento_nombre:
                medicamento_nombre = medicamento_obj.nombre
        elif isinstance(request.data.get('medicamento'), str) and not medicamento_nombre:
            medicamento_nombre = request.data.get('medicamento').strip()

        if not medicamento_obj and not medicamento_nombre and treatment.producto:
            medicamento_obj = treatment.producto
            medicamento_nombre = treatment.producto.nombre

        if not medicamento_nombre or not dosis_aplicada:
            return Response(
                {'error': 'El medicamento y la dosis aplicada son obligatorios.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if fecha_raw:
            try:
                fecha_aplicacion = date.fromisoformat(str(fecha_raw))
            except ValueError:
                return Response({'error': 'Formato de fecha inválido (YYYY-MM-DD).'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            fecha_aplicacion = timezone.localdate()

        TreatmentDose.objects.create(
            tratamiento=treatment,
            medicamento=medicamento_obj,
            medicamento_nombre=medicamento_nombre,
            dosis_aplicada=dosis_aplicada,
            fecha_aplicacion=fecha_aplicacion,
            notas=notas,
        )

        fecha_inicio_raw = request.data.get('fecha_inicio')
        fecha_fin_raw = request.data.get('fecha_fin_tratamiento')
        fecha_cuarentena_raw = request.data.get('fecha_fin_cuarentena')
        dias_cuarentena_raw = request.data.get('dias_cuarentena')
        en_cuarentena_flag = request.data.get('en_cuarentena')

        if fecha_inicio_raw:
            try:
                treatment.fecha_inicio = date.fromisoformat(str(fecha_inicio_raw))
            except ValueError:
                return Response({'error': 'Formato inválido en fecha de inicio (YYYY-MM-DD).'}, status=status.HTTP_400_BAD_REQUEST)
        if fecha_fin_raw:
            try:
                treatment.fecha_fin_tratamiento = date.fromisoformat(str(fecha_fin_raw))
            except ValueError:
                return Response({'error': 'Formato inválido en fecha de finalización (YYYY-MM-DD).'}, status=status.HTTP_400_BAD_REQUEST)
        if fecha_cuarentena_raw:
            try:
                treatment.fecha_fin_cuarentena = date.fromisoformat(str(fecha_cuarentena_raw))
                treatment.en_cuarentena = True
            except ValueError:
                return Response({'error': 'Formato inválido en fecha de cuarentena (YYYY-MM-DD).'}, status=status.HTTP_400_BAD_REQUEST)
        elif dias_cuarentena_raw is not None and str(dias_cuarentena_raw).strip() != '':
            try:
                dias_q = max(1, int(dias_cuarentena_raw))
                base_q = treatment.fecha_fin_cuarentena if (treatment.en_cuarentena and treatment.fecha_fin_cuarentena and treatment.fecha_fin_cuarentena > timezone.localdate()) else timezone.localdate()
                treatment.fecha_fin_cuarentena = base_q + timedelta(days=dias_q)
                treatment.en_cuarentena = True
            except (TypeError, ValueError):
                pass
        elif en_cuarentena_flag is not None:
            treatment.en_cuarentena = bool(en_cuarentena_flag)

        nuevo_estado = (request.data.get('estado') or '').strip().upper()
        if nuevo_estado in ['EN_CURSO', 'FINALIZADO']:
            treatment.estado = nuevo_estado

        treatment.save()
        treatment.refresh_from_db()
        return Response(TreatmentSerializer(treatment).data, status=status.HTTP_201_CREATED)

    def get_queryset(self):
        queryset = super().get_queryset()
        if is_ganadero_user(self.request.user):
            queryset = queryset.filter(
                models.Q(animal__owner=self.request.user) | models.Q(animal__lote__owner=self.request.user)
            )
        animal_id = self.request.query_params.get('animal')
        if animal_id:
            queryset = queryset.filter(animal_id=animal_id)
        return queryset

    @action(detail=False, methods=['get'], url_path='quarantine-summary')
    def quarantine_summary(self, request):
        """Detecta posibles brotes (2+ animales con mismo diagnóstico reciente) y resume cuarentenas activas."""
        today = timezone.localdate()
        qs = self.get_queryset()
        recent_qs = qs.filter(fecha__gte=today - timedelta(days=45), animal__estado__in=['ACTIVO', 'ALIVE'])

        # Agrupar por diagnóstico normalizado en Python para evitar diferencias de mayúsculas/espacios
        by_diag = {}
        for tr in recent_qs:
            key = (tr.diagnostico or '').strip().lower()
            if not key:
                continue
            entry = by_diag.setdefault(key, {
                'diagnostico': tr.diagnostico.strip(),
                'animales': set(),
                'en_cuarentena': 0,
                'lotes': set(),
            })
            if tr.animal_id not in entry['animales']:
                entry['animales'].add(tr.animal_id)
                if tr.en_cuarentena and (tr.fecha_fin_cuarentena is None or tr.fecha_fin_cuarentena >= today):
                    entry['en_cuarentena'] += 1
            if tr.animal and tr.animal.lote:
                entry['lotes'].add(tr.animal.lote.nombre)

        outbreaks = [
            {
                'diagnostico': info['diagnostico'],
                'animales_afectados': len(info['animales']),
                'en_cuarentena': info['en_cuarentena'],
                'lotes': sorted(info['lotes']),
            }
            for info in by_diag.values()
            if len(info['animales']) >= 2
        ]
        outbreaks.sort(key=lambda x: x['animales_afectados'], reverse=True)

        active_quarantines = (
            qs.filter(en_cuarentena=True)
            .filter(Q(fecha_fin_cuarentena__isnull=True) | Q(fecha_fin_cuarentena__gte=today))
            .values('animal_id')
            .distinct()
            .count()
        )
        active_withdrawals = qs.filter(fecha_apta_faeno__gt=today).values('animal_id').distinct().count()

        return Response({
            'active_quarantines': active_quarantines,
            'active_withdrawals': active_withdrawals,
            'outbreaks': outbreaks,
        })

    @action(detail=False, methods=['post'], url_path='quarantine-outbreak')
    def quarantine_outbreak(self, request):
        """Aplica cuarentena masiva a los animales recientes con un mismo diagnóstico."""
        diagnostico = (request.data.get('diagnostico') or '').strip()
        if not diagnostico:
            return Response({'detail': 'El diagnóstico es obligatorio.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            dias = max(1, min(90, int(request.data.get('dias_cuarentena', 14))))
        except (TypeError, ValueError):
            dias = 14

        today = timezone.localdate()
        fin_cuarentena = today + timedelta(days=dias)
        qs = self.get_queryset().filter(
            fecha__gte=today - timedelta(days=45),
            diagnostico__iexact=diagnostico,
            animal__estado__in=['ACTIVO', 'ALIVE'],
        )
        updated = qs.update(en_cuarentena=True, fecha_fin_cuarentena=fin_cuarentena)
        return Response({
            'updated_treatments': updated,
            'fecha_fin_cuarentena': str(fin_cuarentena),
        })
