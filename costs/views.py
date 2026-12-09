from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from django.db import models
from .models import CostCategory, CostRecord
from .serializers import CostCategorySerializer, CostRecordSerializer

class CostCategoryViewSet(viewsets.ModelViewSet):
    queryset = CostCategory.objects.all().order_by('nombre')
    serializer_class = CostCategorySerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

class CostRecordViewSet(viewsets.ModelViewSet):
    queryset = CostRecord.objects.all()
    serializer_class = CostRecordSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

    def get_queryset(self):
        queryset = super().get_queryset()
        if is_ganadero_user(self.request.user):
            queryset = queryset.filter(
                models.Q(owner=self.request.user) |
                models.Q(lote__owner=self.request.user) |
                models.Q(animal__owner=self.request.user) |
                models.Q(animal__lote__owner=self.request.user)
            )
        lote_id = self.request.query_params.get('lote')
        animal_id = self.request.query_params.get('animal')
        
        if lote_id:
            queryset = queryset.filter(lote_id=lote_id)
        if animal_id:
            queryset = queryset.filter(animal_id=animal_id)
            
        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)
