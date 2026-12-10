from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet, RoleViewSet, ClearOperationalDataView

router = DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'roles', RoleViewSet)

urlpatterns = [
    path('admin/clear-operational-data/', ClearOperationalDataView.as_view(), name='clear_operational_data'),
    path('', include(router.urls)),
]
