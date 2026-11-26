import { useState, useEffect } from 'react';
import {
  Wheat, Plus, Search, RefreshCw, Layers, Beef,
  Scale, AlertCircle, CheckCircle2, ChevronRight, Clock,
  Calendar, DollarSign
} from 'lucide-react';
import { feedingService, lotsService } from '../../services/api';
import FeedingModal from './FeedingModal';

export default function Feeding() {
  const [lots, setLots] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState('ACTIVO');

  // Lote seleccionado para el modal de alimentación
  const [selectedLotForModal, setSelectedLotForModal] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const fetchFeedingData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [lotsRes, recordsRes] = await Promise.all([
        lotsService.getAll(),
        feedingService.getRecords(),
      ]);

      const lotsData = Array.isArray(lotsRes.data) ? lotsRes.data : (lotsRes.data?.results || []);
      const recordsData = Array.isArray(recordsRes.data) ? recordsRes.data : (recordsRes.data?.results || []);

      setLots(lotsData);
      setRecentRecords(recordsData);
    } catch (err) {
      console.error('Error al cargar datos de alimentación:', err);
      setError('No se pudo cargar la información de alimentación.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedingData();
  }, []);

  const handleSaveFeeding = async (payload) => {
    try {
      await feedingService.createRecord(payload);
      setSelectedLotForModal(null);
      setToastMsg(`Suministro registrado exitosamente.`);
      setTimeout(() => setToastMsg(null), 3000);
      await fetchFeedingData();
    } catch (err) {
      console.error('Error al registrar alimentación', err);
      alert(err.response?.data?.error || 'Error al guardar el suministro de alimentación.');
    }
  };

  // Filtrado de lotes
  const filteredLots = lots.filter((lot) => {
    const matchSearch =
      lot.nombre.toLowerCase().includes(search.toLowerCase()) ||
      lot.codigo.toLowerCase().includes(search.toLowerCase()) ||
      (lot.corral && lot.corral.toLowerCase().includes(search.toLowerCase()));
    const matchEstado = filterEstado === 'ALL' || lot.estado === filterEstado;
    return matchSearch && matchEstado;
  });

  // Métricas acumuladas globales
  const totalAnimales = lots.reduce((acc, l) => acc + (l.cantidad_animales || 0), 0);
  const lotesActivos = lots.filter((l) => l.estado === 'ACTIVO').length;

  // Obtener la última alimentación de un lote específico
  const getLastFeedingForLot = (lotId) => {
    return recentRecords.find((r) => r.lote === lotId || r.lote?.id === lotId);
  };

  return (
    <div className="flex flex-col gap-4 pb-16 max-w-7xl mx-auto w-full px-2 sm:px-4">
      {/* ── NOTIFICACIÓN TOAST ── */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-emerald-700 text-white font-bold text-xs shadow-xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={16} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Nutrición y Comederos
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-0.5">
            Alimentación por Lotes
          </h1>
          <p className="text-[11px] sm:text-xs text-gray-500">
            Control diario de ración, cálculo de consumo real y registro de sobras en comedero.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={fetchFeedingData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-emerald-700 hover:border-emerald-300 shadow-sm transition-all text-xs font-semibold cursor-pointer"
            title="Actualizar datos"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      {/* ── TARJETAS DE MÉTRICAS GLOBALES ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Lotes en Engorde</span>
            <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Layers size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">{lotesActivos}</span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Lotes activos</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Total Cabezas</span>
            <div className="w-6 h-6 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
              <Beef size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">{totalAnimales}</span>
            <span className="text-[10px] text-teal-700 block font-semibold mt-0.5">Bajo ración diaria</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Suministros Totales</span>
            <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Wheat size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">{recentRecords.length}</span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Registros cargados</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Consumo Acumulado</span>
            <div className="w-6 h-6 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600">
              <Scale size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-violet-700 leading-none">
              {recentRecords.reduce((acc, r) => acc + (parseFloat(r.consumo_total) || 0), 0).toLocaleString()} <span className="text-xs font-bold text-violet-400">kg</span>
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Total consumido</span>
          </div>
        </div>
      </div>

      {/* ── BARRA DE BÚSQUEDA Y FILTROS ── */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-white p-2.5 sm:p-3 rounded-2xl shadow-sm border border-gray-100">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar lote por código, nombre o corral..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto">
          <button
            onClick={() => setFilterEstado('ACTIVO')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterEstado === 'ACTIVO'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Activos
          </button>
          <button
            onClick={() => setFilterEstado('ALL')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filterEstado === 'ALL'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Todos
          </button>
        </div>
      </div>

      {/* ── CUADRÍCULA DE TARJETAS DE LOTES ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-2">
          <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-xs font-medium">Cargando módulos de alimentación...</p>
        </div>
      ) : error ? (
        <div className="p-6 text-center bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-2">
          <AlertCircle size={28} className="text-amber-500" />
          <p className="text-gray-700 font-bold text-xs">{error}</p>
          <button onClick={fetchFeedingData} className="btn btn-primary text-xs font-bold flex items-center gap-1.5">
            <RefreshCw size={13} /> Reintentar
          </button>
        </div>
      ) : filteredLots.length === 0 ? (
        <div className="p-10 text-center bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-2">
          <Wheat size={36} className="text-gray-300 stroke-1" />
          <h3 className="text-xs font-bold text-gray-700">No se encontraron lotes</h3>
          <p className="text-[11px] text-gray-400">Intenta cambiar los términos de búsqueda o el filtro.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {filteredLots.map((lot) => {
            const lastFeeding = getLastFeedingForLot(lot.id);
            const animalesCount = lot.cantidad_animales ?? lot.total_animales ?? 0;

            return (
              <div
                key={lot.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow transition-all border border-gray-100 p-4 flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Indicador de color lateral */}
                <div
                  className={`absolute top-0 left-0 bottom-0 w-1 ${
                    lot.estado === 'ACTIVO' ? 'bg-emerald-500' : 'bg-gray-300'
                  }`}
                />

                {/* Cabecera de la tarjeta */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                          {lot.codigo}
                        </span>
                        {lot.corral && (
                          <span className="text-[10px] text-gray-400 font-medium">
                            Corral {lot.corral}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-black text-gray-900 tracking-tight mt-0.5 group-hover:text-emerald-800 transition-colors">
                        {lot.nombre}
                      </h3>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                        lot.estado === 'ACTIVO'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {lot.estado}
                    </span>
                  </div>

                  {/* Métricas clave del lote */}
                  <div className="grid grid-cols-2 gap-2 my-3">
                    <div className="p-2.5 rounded-xl bg-gray-50 flex flex-col">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Población Activa</span>
                      <span className="text-base font-black text-gray-900 mt-0.5">
                        {animalesCount} <span className="text-[10px] font-semibold text-gray-400">cab</span>
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-gray-50 flex flex-col">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-gray-400">Último Suministro</span>
                      <span className="text-xs font-black text-emerald-800 mt-1 truncate">
                        {lastFeeding ? lastFeeding.fecha : 'Sin registros'}
                      </span>
                    </div>
                  </div>

                  {/* Resumen de la última ración */}
                  {lastFeeding ? (
                    <div className="p-2 rounded-xl bg-emerald-50/60 border border-emerald-100 mb-3 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Wheat size={13} className="text-emerald-700 shrink-0" />
                        <span className="font-extrabold text-emerald-950 text-[11px]">
                          {lastFeeding.tipo_alimento_display || lastFeeding.tipo_alimento || lastFeeding.dieta_nombre || 'Ración'}
                        </span>
                      </div>
                      <span className="text-[11px] font-black text-emerald-800">
                        {lastFeeding.consumo_total} kg
                      </span>
                    </div>
                  ) : (
                    <div className="p-2 rounded-xl bg-gray-50 mb-3 text-[10px] text-gray-400 italic text-center">
                      Aún no se ha registrado suministro en este lote
                    </div>
                  )}
                </div>

                {/* Botón de acción táctil */}
                <button
                  type="button"
                  onClick={() => setSelectedLotForModal(lot)}
                  className="w-full mt-1 min-h-[46px] px-3.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer group-hover:shadow"
                >
                  <Wheat size={16} />
                  <span>Registrar Alimentación</span>
                  <ChevronRight size={16} className="ml-auto opacity-70 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── MODAL INTELIGENTE DE ALIMENTACIÓN ── */}
      <FeedingModal
        isOpen={Boolean(selectedLotForModal)}
        onClose={() => setSelectedLotForModal(null)}
        loteId={selectedLotForModal?.id}
        loteNombre={selectedLotForModal?.nombre || ''}
        cantidadAnimales={selectedLotForModal?.cantidad_animales ?? selectedLotForModal?.total_animales ?? 1}
        onSuccess={async () => {
          setToastMsg('¡Alimentación registrada exitosamente!');
          setTimeout(() => setToastMsg(null), 3000);
          await fetchFeedingData();
        }}
      />
    </div>
  );
}
