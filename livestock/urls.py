from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AnimalViewSet,
    AnimalHistoryView,
    PublicAnimalVerifyView,
    CattleOfferPublicCreateView,
    CattleOfferViewSet,
)

router = DefaultRouter()
router.register(r'animals', AnimalViewSet)
router.register(r'admin/cattle-offers', CattleOfferViewSet, basename='admin-cattle-offers')

urlpatterns = [
    path('cattle-offers/', CattleOfferPublicCreateView.as_view(), name='cattle_offers_public'),
    path('public/animals/<str:arete>/verify/', PublicAnimalVerifyView.as_view(), name='public_animal_verify'),
    path('animals/history/<str:arete>/', AnimalHistoryView.as_view(), name='animal_history'),
    path('', include(router.urls)),
]
