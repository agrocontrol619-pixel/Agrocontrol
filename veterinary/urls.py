from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VeterinaryProductViewSet, TreatmentViewSet

router = DefaultRouter()
router.register(r'vet-products', VeterinaryProductViewSet)
router.register(r'treatments', TreatmentViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
