from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CostCategoryViewSet, CostRecordViewSet

router = DefaultRouter()
router.register(r'cost-categories', CostCategoryViewSet)
router.register(r'cost-records', CostRecordViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
