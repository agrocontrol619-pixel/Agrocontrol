from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DietViewSet, FeedingRecordViewSet

router = DefaultRouter()
router.register(r'diets', DietViewSet)
router.register(r'feeding-records', FeedingRecordViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
