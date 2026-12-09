from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import VeterinaryProductViewSet, TreatmentViewSet, NotificationsView

router = DefaultRouter()
router.register(r'vet-products', VeterinaryProductViewSet, basename='vet-products')
router.register(r'medicines', VeterinaryProductViewSet, basename='medicines')
router.register(r'treatments', TreatmentViewSet, basename='treatments')

urlpatterns = [
    path('notifications/', NotificationsView.as_view(), name='vet_notifications'),
    path('', include(router.urls)),
]
