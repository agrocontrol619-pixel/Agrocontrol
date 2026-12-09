import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const savedUser = localStorage.getItem('user_data');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error('Error parseando user_data', e);
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    const response = await authService.login({ username, password });
    const { access, refresh, user: apiUser } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    
    // Guardar datos completos del usuario con su rol normalizado
    const userRole = apiUser?.role || 'Administrador';
    const userData = {
      id: apiUser?.id,
      username: apiUser?.username || username,
      first_name: apiUser?.first_name || '',
      last_name: apiUser?.last_name || '',
      email: apiUser?.email || '',
      role: userRole,
      farm_name: apiUser?.farm_name || null,
      avatar_url: apiUser?.avatar_url || null,
    };
    
    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
    return response;
  };

  const register = async (payload) => {
    const response = await authService.register(payload);
    const { access, refresh, user: apiUser } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);

    const userData = {
      id: apiUser?.id,
      username: apiUser?.username || payload.email,
      first_name: apiUser?.first_name || payload.nombre,
      last_name: apiUser?.last_name || '',
      email: apiUser?.email || payload.email,
      role: apiUser?.role || 'Ganadero',
      farm_name: apiUser?.farm_name || payload.nombre_finca,
      avatar_url: apiUser?.avatar_url || null,
    };

    localStorage.setItem('user_data', JSON.stringify(userData));
    setUser(userData);
    return response;
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user_data');
    setUser(null);
  };

  const isAuthenticated = !!user;
  
  // Helpers de rol convenientes
  const roleName = String(user?.role || '').trim().toUpperCase();
  const isAdmin = roleName === 'ADMIN' || roleName === 'ADMINISTRADOR';
  const isComercializador = roleName === 'COMERCIALIZADOR' || roleName === 'COMERCIAL';
  const isGanadero = roleName === 'GANADERO' || roleName === 'CLIENTE';
  const isVeterinario = roleName === 'VETERINARIO';

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role,
        isAdmin,
        isComercializador,
        isGanadero,
        isVeterinario,
        login,
        register,
        logout,
        isAuthenticated,
        loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
