import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * ProtectedRoute con verificación de autenticación y RBAC (Role-Based Access Control).
 * @param {Array<string>} allowedRoles - Roles autorizados (ej: ['ADMIN', 'COMERCIALIZADOR']). Si se omite, solo requiere estar autenticado.
 */
export function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, loading, isComercializador, isVeterinario } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#fffefc' }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Verificación de roles
  if (allowedRoles && allowedRoles.length > 0) {
    const currentRole = String(user?.role || '').trim().toUpperCase();
    const normalizedAllowed = allowedRoles.map(r => String(r).trim().toUpperCase());

    // Normalizar equivalencias como ADMIN / ADMINISTRADOR
    const isAllowed = normalizedAllowed.some(r => {
      if (r === 'ADMIN' && (currentRole === 'ADMIN' || currentRole === 'ADMINISTRADOR')) return true;
      if (r === 'COMERCIALIZADOR' && (currentRole === 'COMERCIALIZADOR' || currentRole === 'COMERCIAL')) return true;
      return currentRole === r;
    });

    if (!isAllowed) {
      // Redirigir a la vista principal según el rol
      const target = isComercializador
        ? '/dashboard-comercial'
        : isVeterinario
          ? '/dashboard-veterinario'
          : '/dashboard';
      return <Navigate to={target} state={{ accessDenied: true, from: location.pathname }} replace />;
    }
  }

  return children;
}
