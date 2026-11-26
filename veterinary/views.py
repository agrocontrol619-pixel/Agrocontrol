from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from users.permissions import IsProductionStaff, is_ganadero_user
from django.db import models
from .models import VeterinaryProduct, Treatment
from .serializers import VeterinaryProductSerializer, TreatmentSerializer

class VeterinaryProductViewSet(viewsets.ModelViewSet):
    queryset = VeterinaryProduct.objects.all()
    serializer_class = VeterinaryProductSerializer
    permission_classes = [IsAuthenticated, IsProductionStaff]

class TreatmentViewSet(viewsets.ModelViewSet):
    queryset = Treatment.objects.all()
    serializer_class = TreatmentSerializer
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
