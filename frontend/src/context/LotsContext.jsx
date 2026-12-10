import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { lotsService } from '../services/api';
import { useAuth } from './AuthContext';

const LotsContext = createContext(null);

export function LotsProvider({ children }) {
  const { user } = useAuth();
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Función para obtener lotes desde el backend
  const fetchLots = useCallback(async (params = {}) => {
    setLoading(true);
    setError(null);
    try {
      const res = await lotsService.getAll(params);
      const data = Array.isArray(res.data) ? res.data : (res.data?.results || []);
      setLots(data);
      return data;
    } catch (err) {
      console.error('Error al sincronizar lotes globales:', err);
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Cargar lotes automáticamente cuando el usuario inicia sesión o cambia
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (user || token) {
      fetchLots();
    } else {
      setLots([]);
    }
  }, [user, fetchLots]);

  // Métodos CRUD reactivos que refrescan automáticamente el estado global
  const createLot = async (lotData) => {
    const res = await lotsService.create(lotData);
    await fetchLots();
    return res.data;
  };

  const updateLot = async (id, lotData) => {
    const res = await lotsService.update(id, lotData);
    await fetchLots();
    return res.data;
  };

  const removeLot = async (id) => {
    const res = await lotsService.remove(id);
    await fetchLots();
    return res.data;
  };

  return (
    <LotsContext.Provider
      value={{
        lots,
        loading,
        error,
        fetchLots,
        refreshLots: fetchLots,
        createLot,
        updateLot,
        removeLot,
      }}
    >
      {children}
    </LotsContext.Provider>
  );
}

export function useLots() {
  const context = useContext(LotsContext);
  if (!context) {
    throw new Error('useLots debe usarse dentro de un LotsProvider');
  }
  return context;
}
