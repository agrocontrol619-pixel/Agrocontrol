from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import transaction, models
from urllib.parse import quote_plus
from .models import User, Role
from lots.models import Farm
from .serializers import UserSerializer, RoleSerializer


def _build_user_payload(user):
    role_name = user.role.name if user.role else 'Sin rol'
    farm = user.farms.first() if hasattr(user, 'farms') else None
    return {
        'id': user.id,
        'username': user.username,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'email': user.email,
        'role': role_name,
        'farm_name': farm.nombre if farm else None,
        'avatar_url': user.avatar_url,
        'is_superuser': user.is_superuser,
        'is_staff': user.is_staff,
    }


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = _build_user_payload(self.user)
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class PublicRegisterView(APIView):
    """
    Endpoint público POST /api/auth/register/ (sin JWT).
    Crea un usuario con rol GANADERO, crea su Farm con owner=user y devuelve JWT.
    """
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        nombre = (request.data.get('nombre') or request.data.get('first_name') or '').strip()
        email = (request.data.get('email') or '').strip().lower()
        nombre_finca = (request.data.get('nombre_finca') or request.data.get('farm_name') or '').strip()
        password = request.data.get('password') or ''

        if not nombre or not email or not nombre_finca or not password:
            return Response(
                {'error': 'Todos los campos son obligatorios: nombre, email, nombre_finca y password.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(password) < 6:
            return Response(
                {'error': 'La contraseña debe tener al menos 6 caracteres.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if User.objects.filter(models.Q(email__iexact=email) | models.Q(username__iexact=email)).exists():
            return Response(
                {'error': 'Ya existe una cuenta registrada con ese correo electrónico.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        rol_ganadero, _ = Role.objects.get_or_create(
            name='Ganadero',
            defaults={'description': 'Productor / Cliente con acceso aislado a su propia finca'}
        )

        avatar_url = (
            f"https://ui-avatars.com/api/?name={quote_plus(nombre)}"
            f"&background=059669&color=ffffff&bold=true&size=128"
        )

        user = User(
            username=email,
            email=email,
            first_name=nombre,
            role=rol_ganadero,
            avatar_url=avatar_url,
            is_active=True,
        )
        user.set_password(password)
        user.save()

        Farm.objects.create(nombre=nombre_finca, owner=user)

        refresh = RefreshToken.for_user(user)
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': _build_user_payload(user),
            'message': 'Cuenta creada exitosamente.',
        }, status=status.HTTP_201_CREATED)


class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


class RoleViewSet(viewsets.ModelViewSet):
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().select_related('role').prefetch_related('farms').order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def destroy(self, request, *args, **kwargs):
        user = self.get_object()
        user.is_active = False
        user.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ClearOperationalDataView(APIView):
    """
    POST /api/admin/clear-operational-data/
    Exclusivo para superusuarios/administradores: vacía los datos operativos
    manteniendo usuarios, roles y categorías.
    """
    permission_classes = [IsAuthenticated, IsAdminUser]

    def post(self, request):
        from livestock.management.commands.clear_operational_data import wipe_operational_data
        counts = wipe_operational_data()
        return Response({'status': 'cleared', 'deleted': counts})
