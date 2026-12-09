from django.contrib import admin
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from django.views.generic import TemplateView
from django.views.static import serve
from django.contrib.auth import get_user_model


def health_check(request):
    try:
        user_count = get_user_model().objects.count()
        return JsonResponse({'status': 'ok', 'users_count': user_count})
    except Exception as exc:
        return JsonResponse({'status': 'error', 'detail': str(exc)}, status=500)
from rest_framework_simplejwt.views import (
    TokenRefreshView,
)
from users.views import CustomTokenObtainPairView, CurrentUserView, PublicRegisterView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='health_check'),
    
    # JWT Auth Endpoints con user & role en payload
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/register/', PublicRegisterView.as_view(), name='auth_register'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/me/', CurrentUserView.as_view(), name='current_user'),
    path('api/v1/auth/login/', CustomTokenObtainPairView.as_view(), name='v1_token_obtain_pair'),
    path('api/v1/auth/register/', PublicRegisterView.as_view(), name='v1_auth_register'),
    path('api/v1/auth/refresh/', TokenRefreshView.as_view(), name='v1_token_refresh'),
    path('api/v1/auth/me/', CurrentUserView.as_view(), name='v1_current_user'),
    
    # App Endpoints (api/)
    path('api/', include('users.urls')),
    path('api/', include('lots.urls')),
    path('api/', include('livestock.urls')),
    path('api/', include('weighing.urls')),
    path('api/', include('feeding.urls')),
    path('api/', include('veterinary.urls')),
    path('api/', include('costs.urls')),
    path('api/', include('dashboard.urls')),
    path('api/', include('reports.urls')),

    # App Endpoints (api/v1/)
    path('api/v1/', include('users.urls')),
    path('api/v1/', include('lots.urls')),
    path('api/v1/', include('livestock.urls')),
    path('api/v1/', include('weighing.urls')),
    path('api/v1/', include('feeding.urls')),
    path('api/v1/', include('veterinary.urls')),
    path('api/v1/', include('costs.urls')),
    path('api/v1/', include('dashboard.urls')),
    path('api/v1/', include('reports.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
else:
    urlpatterns += [
        re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
    ]

if (settings.BASE_DIR / 'frontend' / 'dist' / 'index.html').exists():
    urlpatterns += [
        re_path(r'^(?!api/|admin/|media/|static/|assets/).*$', TemplateView.as_view(template_name='index.html')),
    ]

