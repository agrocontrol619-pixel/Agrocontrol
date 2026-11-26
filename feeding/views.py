from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from .models import Diet, FeedingRecord
from .serializers import DietSerializer, FeedingRecordSerializer

class DietViewSet(viewsets.ModelViewSet):
    queryset = Diet.objects.all().order_by('nombre')
    serializer_class = DietSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

class FeedingRecordViewSet(viewsets.ModelViewSet):
    queryset = FeedingRecord.objects.all().select_related('lote', 'dieta').order_by('-fecha', '-id')
    serializer_class = FeedingRecordSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get_queryset(self):
        queryset = super().get_queryset()
        if is_ganadero_user(self.request.user):
            queryset = queryset.filter(lote__owner=self.request.user)
        lote_id = self.request.query_params.get('lote') or self.request.query_params.get('lot')
        fecha = self.request.query_params.get('fecha')
        tipo = self.request.query_params.get('tipo')

        if lote_id:
            queryset = queryset.filter(lote_id=lote_id)
        if fecha:
            queryset = queryset.filter(fecha=fecha)
        if tipo:
            queryset = queryset.filter(tipo_alimento=tipo)

        return queryset
