from rest_framework import permissions

def is_ganadero_user(user):
    """Retorna True si el usuario autenticado tiene rol GANADERO / CLIENTE."""
    if not user or not user.is_authenticated:
        return False
    if user.is_superuser or user.is_staff:
        return False
    role_name = getattr(getattr(user, 'role', None), 'name', '') or ''
    return str(role_name).strip().upper() in ['GANADERO', 'CLIENTE']


class IsProductionStaff(permissions.BasePermission):
    """
    Permiso para proteger módulos de producción ganadera:
    Lotes, Ganado, Pesajes, Alimentación, Sanidad, Costos, Reportes y Dashboard de Operaciones.
    
    Permite acceso a:
    - Superusuarios / Administradores de Django (is_staff / is_superuser)
    - Usuarios con rol 'ADMIN', 'ADMINISTRADOR', 'VETERINARIO'
    - Usuarios con rol 'GANADERO' / 'CLIENTE' (con aislamiento multi-tenant en get_queryset)
    
    Deniega terminantemente el acceso (403 Forbidden) a usuarios con rol 'COMERCIALIZADOR'.
    """
    message = "Acceso denegado: este módulo de producción ganadera es exclusivo para el equipo técnico y administradores."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        if user.is_superuser or user.is_staff:
            return True

        role_name = getattr(getattr(user, 'role', None), 'name', '') or ''
        role_upper = str(role_name).strip().upper()

        # Si el usuario es Comercializador, denegar acceso a producción
        if role_upper in ['COMERCIALIZADOR', 'COMERCIAL']:
            return False

        # Permitir a roles operativos y administrativos
        return True


class IsOfferOwnerOrAdmin(permissions.BasePermission):
    """
    Permiso de objeto para CattleOffer:
    - Admin/Staff pueden ver, editar y borrar cualquier oferta.
    - Usuarios comerciales autenticados solo pueden editar o borrar SUS propias ofertas.
    """
    message = "No tienes permiso para modificar o eliminar una oferta que no fue creada por ti."

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False

        if user.is_superuser or user.is_staff:
            return True

        role_name = getattr(getattr(user, 'role', None), 'name', '') or ''
        role_upper = str(role_name).strip().upper()

        if role_upper in ['ADMIN', 'ADMINISTRADOR']:
            return True

        # Métodos de lectura segura (GET, HEAD, OPTIONS)
        if request.method in permissions.SAFE_METHODS:
            return True

        # Para modificar/borrar, debe ser el creador
        return obj.usuario_creado_id == user.id
