from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import WeighingViewSet

router = DefaultRouter()
router.register(r'weighings', WeighingViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
