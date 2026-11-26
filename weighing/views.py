from rest_framework import viewsets, status
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction, models
from .models import Weighing
from .serializers import WeighingSerializer
from livestock.models import Animal

class WeighingViewSet(viewsets.ModelViewSet):
    queryset = Weighing.objects.all()
    serializer_class = WeighingSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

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

    @action(detail=False, methods=['post'])
    def batch_lot(self, request):
        lote_id = request.data.get('lote')
        fecha = request.data.get('fecha')
        peso_total = request.data.get('peso_total')
        meta_gmd = request.data.get('meta_gmd', 1.000)

        if not all([lote_id, fecha, peso_total]):
            return Response({"error": "Faltan datos requeridos (lote, fecha, peso_total)"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            peso_total = float(peso_total)
            meta_gmd = float(meta_gmd)
        except ValueError:
            return Response({"error": "peso_total y meta_gmd deben ser números válidos"}, status=status.HTTP_400_BAD_REQUEST)

        animales_activos = Animal.objects.filter(lote_id=lote_id, estado='ACTIVO')
        count = animales_activos.count()

        if count == 0:
            return Response({"error": "El lote seleccionado no tiene animales activos"}, status=status.HTTP_400_BAD_REQUEST)

        peso_promedio = peso_total / count

        created_count = 0
        with transaction.atomic():
            for animal in animales_activos:
                Weighing.objects.create(
                    animal=animal,
                    fecha=fecha,
                    peso_actual=peso_promedio,
                    meta_gmd=meta_gmd
                )
                created_count += 1

        return Response({
            "message": f"Se registraron {created_count} pesajes exitosamente",
            "count": created_count,
            "peso_promedio": peso_promedio
        }, status=status.HTTP_201_CREATED)
