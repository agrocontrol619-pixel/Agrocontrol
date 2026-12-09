import { useState, useEffect, useMemo } from 'react';
import {
  Wheat, Plus, Search, RefreshCw, Layers, Scale, AlertCircle,
  CheckCircle2, ChevronRight, Clock, DollarSign, Trash2,
  ClipboardList, BookOpen, AlertTriangle
} from 'lucide-react';
import { feedingService, lotsService } from '../../services/api';
import FeedingModal from './FeedingModal';

const FOOD_TYPE_LABELS = {
  BALANCEADO: 'Balanceado',
  SILO: 'Silo',
  HENO: 'Heno',
  MELAZA: 'Melaza',
  OTRO: 'Otro',
};

export default function Feeding() {
  const [activeTab, setActiveTab] = useState('lots'); // 'lots' | 'history' | 'diets'
  const [lots, setLots] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [diets, setDiets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filtros Pestaña Lotes
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState('ACTIVO'); // 'ACTIVO' | 'PENDING_TODAY' | 'ALL'

  // Filtros Pestaña Historial
  const [historyLotFilter, setHistoryLotFilter] = useState('ALL');
  const [historyTypeFilter, setHistoryTypeFilter] = useState('ALL');

  // Formulario rápido de Dietas
  const [dietForm, setDietForm] = useState({ nombre: '', costo_por_kg: '', descripcion: '' });
  const [savingDiet, setSavingDiet] = useState(false);

  // Modal de alimentación y notificaciones
  const [selectedLotForModal, setSelectedLotForModal] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchFeedingData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [lotsRes, recordsRes, dietsRes] = await Promise.all([
        lotsService.getAll(),
        feedingService.getRecords(),
        feedingService.getDiets(),
      ]);

      const lotsData = Array.isArray(lotsRes.data) ? lotsRes.data : (lotsRes.data?.results || []);
      const recordsData = Array.isArray(recordsRes.data) ? recordsRes.data : (recordsRes.data?.results || []);
      const dietsData = Array.isArray(dietsRes.data) ? dietsRes.data : (dietsRes.data?.results || []);

      setLots(lotsData);
      setRecentRecords(recordsData);
      setDiets(dietsData);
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

  const getLastFeedingForLot = (lotId) => {
    return recentRecords.find((r) => r.lote === lotId || r.lote?.id === lotId);
  };

  const getLotFeederStatus = (lot) => {
    const animalesCount = lot.cantidad_animales ?? lot.total_animales ?? 0;
    if (lot.estado !== 'ACTIVO') return 'INACTIVO';
    if (animalesCount <= 0) return 'SIN_ANIMALES';
    const hasToday = recentRecords.some(
      (r) => (r.lote === lot.id || r.lote?.id === lot.id) && r.fecha === todayStr
    );
    return hasToday ? 'ALIMENTADO_HOY' : 'PENDIENTE_HOY';
  };

  // Métricas globales
  const metrics = useMemo(() => {
    const activeLots = lots.filter((l) => l.estado === 'ACTIVO');
    const pendingTodayCount = activeLots.filter((l) => getLotFeederStatus(l) === 'PENDIENTE_HOY').length;
    const fedTodayCount = activeLots.filter((l) => getLotFeederStatus(l) === 'ALIMENTADO_HOY').length;

    const totalConsumed = recentRecords.reduce((acc, r) => acc + (parseFloat(r.consumo_total) || 0), 0);
    const totalOffered = recentRecords.reduce((acc, r) => acc + (parseFloat(r.ofrecido_total ?? r.cantidad_ofrecida) || 0), 0);
    const totalRejected = recentRecords.reduce((acc, r) => acc + (parseFloat(r.rechazo_total ?? r.rechazo) || 0), 0);
    const totalCost = recentRecords.reduce((acc, r) => acc + (parseFloat(r.costo_total) || 0), 0);

    const rejectionPct = totalOffered > 0 ? (totalRejected / totalOffered) * 100 : 0;

    return {
      activeLotsCount: activeLots.length,
      pendingTodayCount,
      fedTodayCount,
      totalConsumed,
      totalCost,
      rejectionPct,
    };
  }, [lots, recentRecords, todayStr]);

  // Consumo por tipo de alimento
  const consumptionByType = useMemo(() => {
    const map = {};
    recentRecords.forEach((r) => {
      const key = r.tipo_alimento || 'OTRO';
      if (!map[key]) map[key] = { tipo: FOOD_TYPE_LABELS[key] || key, kg: 0, costo: 0 };
      map[key].kg += parseFloat(r.consumo_total) || 0;
      map[key].costo += parseFloat(r.costo_total) || 0;
    });
    const list = Object.values(map).sort((a, b) => b.kg - a.kg);
    const maxKg = list.length > 0 ? Math.max(...list.map((x) => x.kg), 1) : 1;
    return list.map((item) => ({ ...item, pct: Math.round((item.kg / maxKg) * 100) }));
  }, [recentRecords]);

  // Filtrado de lotes
  const filteredLots = lots.filter((lot) => {
    const matchSearch =
      lot.nombre.toLowerCase().includes(search.toLowerCase()) ||
      lot.codigo.toLowerCase().includes(search.toLowerCase()) ||
      (lot.corral && lot.corral.toLowerCase().includes(search.toLowerCase()));
    if (!matchSearch) return false;
    if (filterEstado === 'ACTIVO') return lot.estado === 'ACTIVO';
    if (filterEstado === 'PENDING_TODAY') return getLotFeederStatus(lot) === 'PENDIENTE_HOY';
    return true;
  });

  // Filtrado de historial
  const filteredHistory = recentRecords.filter((r) => {
    const lotId = r.lote?.id || r.lote;
    if (historyLotFilter !== 'ALL' && String(lotId) !== String(historyLotFilter)) return false;
    if (historyTypeFilter !== 'ALL' && r.tipo_alimento !== historyTypeFilter) return false;
    return true;
  });

  const handleOpenQuickModal = () => {
    const firstPending = lots.find((l) => getLotFeederStatus(l) === 'PENDIENTE_HOY');
    const firstActive = lots.find((l) => l.estado === 'ACTIVO');
    const target = firstPending || firstActive || lots[0];
    if (target) {
      setSelectedLotForModal(target);
    } else {
      alert('Primero debes crear al menos un lote en el módulo de Lotes.');
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!window.confirm('¿Eliminar este registro de alimentación?')) return;
    try {
      await feedingService.removeRecord(recordId);
      showToast('Registro eliminado.');
      await fetchFeedingData();
    } catch (err) {
      console.error('Error al eliminar registro:', err);
      alert('No se pudo eliminar el registro.');
    }
  };

  const handleCreateDiet = async (e) => {
    e.preventDefault();
    if (!dietForm.nombre.trim() || !dietForm.costo_por_kg) return;
    setSavingDiet(true);
    try {
      await feedingService.createDiet({
        nombre: dietForm.nombre.trim(),
        costo_por_kg: parseFloat(dietForm.costo_por_kg),
        descripcion: dietForm.descripcion.trim(),
      });
      setDietForm({ nombre: '', costo_por_kg: '', descripcion: '' });
      showToast('Dieta registrada en el catálogo.');
      await fetchFeedingData();
    } catch (err) {
      console.error('Error al crear dieta:', err);
      alert('Error al crear dieta. Verifica que el nombre no esté repetido.');
    } finally {
      setSavingDiet(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-16 max-w-7xl mx-auto w-full px-2 sm:px-4">
      {/* ── NOTIFICACIÓN TOAST ── */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-emerald-700 text-white font-bold text-xs shadow-xl flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            Nutrición y Comederos
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight mt-0.5">
            Alimentación por Lotes
          </h1>
          <p className="text-xs text-gray-500">
            Control diario de ración, semáforo de comederos, rechazo y costos de nutrición.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={fetchFeedingData}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-emerald-700 hover:border-emerald-300 shadow-xs transition-all text-xs font-semibold cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={handleOpenQuickModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all text-xs font-bold cursor-pointer"
          >
            <Plus size={15} />
            <span>Registrar Suministro</span>
          </button>
        </div>
      </div>

      {/* ── 4 KPIS COMPACTOS EN UNA SOLA FILA ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl shadow-xs p-3.5 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Comederos Hoy</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Layers size={14} />
            </div>
          </div>
          <div className="mt-1.5">
            <span className="text-xl font-black text-slate-900">
              {metrics.fedTodayCount}/{metrics.activeLotsCount}
            </span>
            <span className="text-[11px] text-amber-700 block font-semibold mt-0.5">
              {metrics.pendingTodayCount > 0 ? `${metrics.pendingTodayCount} pendiente(s) hoy` : 'Todos al día'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-xs p-3.5 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Consumo Real</span>
            <div className="w-7 h-7 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600">
              <Scale size={14} />
            </div>
          </div>
          <div className="mt-1.5">
            <span className="text-xl font-black text-violet-700">
              {metrics.totalConsumed.toLocaleString('es-BO', { maximumFractionDigits: 1 })}{' '}
              <span className="text-xs font-bold text-violet-400">kg</span>
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              {recentRecords.length} suministros cargados
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-xs p-3.5 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Rechazo / Sobrante</span>
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${metrics.rejectionPct > 5 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
              <AlertTriangle size={14} />
            </div>
          </div>
          <div className="mt-1.5">
            <span className={`text-xl font-black ${metrics.rejectionPct > 5 ? 'text-amber-600' : 'text-emerald-700'}`}>
              {metrics.rejectionPct.toFixed(1)}%
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">
              {metrics.rejectionPct > 5 ? 'Revisar exceso en ración' : 'Aprovechamiento óptimo'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-xs p-3.5 border border-slate-200 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Costo en Alimento</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <DollarSign size={14} />
            </div>
          </div>
          <div className="mt-1.5">
            <span className="text-xl font-black text-slate-900">
              Bs. {metrics.totalCost.toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-slate-500 block mt-0.5">Inversión acumulada</span>
          </div>
        </div>
      </div>

      {/* ── PESTAÑAS DE NAVEGACIÓN ── */}
      <div className="flex items-center gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200 shadow-xs flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('lots')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'lots' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Wheat size={15} /> Control por Lotes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'history' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardList size={15} /> Historial de Suministros ({recentRecords.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('diets')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'diets' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen size={15} /> Catálogo de Dietas ({diets.length})
        </button>
      </div>

      {/* ── CONTENIDO SEGÚN PESTAÑA ── */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-2 bg-white rounded-2xl border border-slate-200">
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
      ) : (
        <>
          {/* 1. PESTAÑA CONTROL POR LOTES */}
          {activeTab === 'lots' && (
            <>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-white p-2.5 sm:p-3 rounded-xl shadow-xs border border-slate-200">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar lote por código, nombre o corral..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white transition-all"
                  />
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => setFilterEstado('ACTIVO')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      filterEstado === 'ACTIVO' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Activos
                  </button>
                  <button
                    onClick={() => setFilterEstado('PENDING_TODAY')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      filterEstado === 'PENDING_TODAY' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Pendientes Hoy ({metrics.pendingTodayCount})
                  </button>
                  <button
                    onClick={() => setFilterEstado('ALL')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      filterEstado === 'ALL' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Todos
                  </button>
                </div>
              </div>

              {filteredLots.length === 0 ? (
                <div className="p-10 text-center bg-white rounded-2xl border border-slate-200 flex flex-col items-center gap-2">
                  <Wheat size={36} className="text-gray-300 stroke-1" />
                  <h3 className="text-xs font-bold text-gray-700">No se encontraron lotes</h3>
                  <p className="text-[11px] text-gray-400">Cambia los términos de búsqueda o el filtro.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
                  {filteredLots.map((lot) => {
                    const lastFeeding = getLastFeedingForLot(lot.id);
                    const animalesCount = lot.cantidad_animales ?? lot.total_animales ?? 0;
                    const feederStatus = getLotFeederStatus(lot);

                    const statusBadge = {
                      ALIMENTADO_HOY: { label: 'Alimentado hoy', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
                      PENDIENTE_HOY: { label: 'Pendiente hoy', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
                      SIN_ANIMALES: { label: 'Sin animales', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
                      INACTIVO: { label: lot.estado, cls: 'bg-slate-100 text-slate-500 border-slate-200' },
                    }[feederStatus];

                    return (
                      <div
                        key={lot.id}
                        className="bg-white rounded-xl shadow-xs hover:shadow-md transition-all border border-slate-200 p-4 flex flex-col justify-between relative overflow-hidden"
                      >
                        <div
                          className={`absolute top-0 left-0 bottom-0 w-1 ${
                            feederStatus === 'ALIMENTADO_HOY'
                              ? 'bg-emerald-500'
                              : feederStatus === 'PENDIENTE_HOY'
                              ? 'bg-amber-400'
                              : 'bg-slate-300'
                          }`}
                        />

                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2.5">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                  {lot.codigo}
                                </span>
                                {lot.corral && (
                                  <span className="text-[11px] text-slate-400 font-medium">· {lot.corral}</span>
                                )}
                              </div>
                              <h3 className="text-sm font-black text-slate-900 mt-1 truncate">{lot.nombre}</h3>
                            </div>

                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${statusBadge.cls}`}>
                              {statusBadge.label}
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 mb-3 text-center">
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-[10px] font-semibold text-slate-400 block">Cabezas</span>
                              <span className="text-sm font-black text-slate-900">{animalesCount}</span>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-[10px] font-semibold text-slate-400 block">Últ. Fecha</span>
                              <span className="text-xs font-bold text-slate-800">{lastFeeding ? lastFeeding.fecha : '—'}</span>
                            </div>
                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                              <span className="text-[10px] font-semibold text-slate-400 block">Consumo/Cab</span>
                              <span className="text-xs font-bold text-emerald-700">
                                {lastFeeding?.consumo_por_animal ? `${lastFeeding.consumo_por_animal} kg` : '—'}
                              </span>
                            </div>
                          </div>

                          {lastFeeding ? (
                            <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50/70 border border-emerald-100 mb-3 text-xs flex items-center justify-between">
                              <span className="font-bold text-emerald-950 truncate">
                                {lastFeeding.tipo_alimento_display || lastFeeding.tipo_alimento || 'Ración'}
                              </span>
                              <span className="font-black text-emerald-800 shrink-0">
                                {lastFeeding.consumo_total} kg · Bs. {Number(lastFeeding.costo_total || 0).toFixed(0)}
                              </span>
                            </div>
                          ) : (
                            <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 mb-3 text-[11px] text-slate-400 text-center">
                              Sin registros de suministro aún
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedLotForModal(lot)}
                          className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Wheat size={14} />
                          <span>Registrar Alimentación</span>
                          <ChevronRight size={14} className="ml-auto opacity-80" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* 2. PESTAÑA HISTORIAL DE SUMINISTROS */}
          {activeTab === 'history' && (
            <div className="flex flex-col gap-4">
              {consumptionByType.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                    Consumo Acumulado por Tipo de Alimento
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {consumptionByType.map((item) => (
                      <div key={item.tipo} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                        <div className="flex justify-between text-xs font-bold text-slate-800">
                          <span>{item.tipo}</span>
                          <span className="text-emerald-700">{item.kg.toLocaleString('es-BO')} kg</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${item.pct}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-500 mt-1 block">
                          Costo: Bs. {item.costo.toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900">Historial de Suministros</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <select
                      value={historyLotFilter}
                      onChange={(e) => setHistoryLotFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50"
                    >
                      <option value="ALL">Todos los lotes</option>
                      {lots.map((l) => (
                        <option key={l.id} value={l.id}>{l.nombre}</option>
                      ))}
                    </select>
                    <select
                      value={historyTypeFilter}
                      onChange={(e) => setHistoryTypeFilter(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50"
                    >
                      <option value="ALL">Todos los tipos</option>
                      {Object.entries(FOOD_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredHistory.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No hay suministros para los filtros seleccionados.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500 bg-slate-50">
                          <th className="py-2.5 px-3 font-bold">Fecha</th>
                          <th className="py-2.5 px-3 font-bold">Lote</th>
                          <th className="py-2.5 px-3 font-bold">Alimento / Dieta</th>
                          <th className="py-2.5 px-3 font-bold">Ofrecido</th>
                          <th className="py-2.5 px-3 font-bold">Rechazo</th>
                          <th className="py-2.5 px-3 font-bold">Consumo Real</th>
                          <th className="py-2.5 px-3 font-bold">Por Cabeza</th>
                          <th className="py-2.5 px-3 font-bold">Costo</th>
                          <th className="py-2.5 px-3 font-bold text-right">Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredHistory.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3">{r.fecha}</td>
                            <td className="py-2.5 px-3 font-semibold text-slate-900">
                              {r.lote_nombre || `Lote #${r.lote}`}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-semibold">
                                {r.dieta_nombre || r.tipo_alimento_display || r.tipo_alimento}
                              </span>
                            </td>
                            <td className="py-2.5 px-3">{r.ofrecido_total ?? r.cantidad_ofrecida ?? 0} kg</td>
                            <td className="py-2.5 px-3 text-amber-700">{r.rechazo_total ?? r.rechazo ?? 0} kg</td>
                            <td className="py-2.5 px-3 font-bold text-emerald-700">{r.consumo_total} kg</td>
                            <td className="py-2.5 px-3">{r.consumo_por_animal ?? '—'} kg/cab</td>
                            <td className="py-2.5 px-3 font-semibold">
                              Bs. {Number(r.costo_total || 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleDeleteRecord(r.id)}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                title="Eliminar registro"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. PESTAÑA CATÁLOGO DE DIETAS */}
          {activeTab === 'diets' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Nueva Dieta Estándar</h3>
                <p className="text-xs text-slate-500 mb-3">
                  Define mezclas de ración y su costo por kilogramo.
                </p>
                <form onSubmit={handleCreateDiet} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre de la Dieta *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: Ración Finalización 70/30"
                      value={dietForm.nombre}
                      onChange={(e) => setDietForm((p) => ({ ...p, nombre: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Costo por kg (Bs) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      placeholder="Ej: 1.85"
                      value={dietForm.costo_por_kg}
                      onChange={(e) => setDietForm((p) => ({ ...p, costo_por_kg: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción / Ingredientes</label>
                    <textarea
                      rows={3}
                      placeholder="Ej: 70% maíz molido, 20% silo de sorgo, 10% núcleo proteico..."
                      value={dietForm.descripcion}
                      onChange={(e) => setDietForm((p) => ({ ...p, descripcion: e.target.value }))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingDiet}
                    className="w-full py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer"
                  >
                    {savingDiet ? 'Guardando...' : 'Guardar Dieta'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-3">Dietas Registradas ({diets.length})</h3>
                {diets.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No hay dietas registradas todavía.</p>
                ) : (
                  <div className="space-y-2.5">
                    {diets.map((d) => (
                      <div key={d.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-bold text-slate-900">{d.nombre}</div>
                          <div className="text-xs text-slate-500 mt-0.5">{d.descripcion || 'Sin descripción registrada.'}</div>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 font-black text-xs shrink-0">
                          Bs. {Number(d.costo_por_kg).toFixed(2)} / kg
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ── MODAL INTELIGENTE DE ALIMENTACIÓN ── */}
      <FeedingModal
        isOpen={Boolean(selectedLotForModal)}
        onClose={() => setSelectedLotForModal(null)}
        loteId={selectedLotForModal?.id}
        loteNombre={selectedLotForModal?.nombre || ''}
        cantidadAnimales={selectedLotForModal?.cantidad_animales ?? selectedLotForModal?.total_animales ?? 1}
        onSuccess={async () => {
          showToast('¡Alimentación registrada exitosamente!');
          await fetchFeedingData();
        }}
      />
    </div>
  );
}
