import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Layers, Beef, Scale, TrendingUp, DollarSign,
  Calendar, CheckCircle2, AlertCircle, RefreshCw, ArrowUpRight,
  ChevronDown, Check, UserCheck, ShieldAlert, MapPin, X, Plus
} from 'lucide-react';
import { lotsService, animalsService } from '../../services/api';
import MapDrawer from '../../components/MapDrawer';

export default function LotDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    cantidad: '10',
    peso_promedio: '350',
    raza: 'Nelore',
    sexo: 'Macho',
    prefijo_arete: '',
  });

  const fetchLotStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await lotsService.getStats(id);
      setData(res.data);
    } catch (err) {
      console.error('Error al cargar detalle del lote:', err);
      setError('No se pudo cargar la información del lote.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLotStats();
  }, [id]);

  const handleStatusChange = async (animalId, arete, newStatus) => {
    setUpdatingId(animalId);
    try {
      await animalsService.changeStatus(animalId, newStatus);
      
      const statusLabels = {
        ALIVE: 'Vivo / Activo',
        SOLD: 'Vendido',
        DEAD: 'Muerto',
      };

      setToastMsg(`Arete #${arete} marcado como "${statusLabels[newStatus] || newStatus}"`);
      setTimeout(() => setToastMsg(null), 3000);

      // Recargar estadísticas y lista actualizada
      await fetchLotStats();
    } catch (err) {
      console.error('Error al actualizar estado del animal', err);
      alert('Error al actualizar el estado del animal.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveGeofence = async ({ polygon, stocking_rate }) => {
    try {
      await lotsService.patch(id, { polygon, stocking_rate });
      setShowMapModal(false);
      setToastMsg('Mapa del potrero y capacidad actualizados');
      setTimeout(() => setToastMsg(null), 3000);
      await fetchLotStats();
    } catch (err) {
      console.error('Error guardando polígono:', err);
      alert('No se pudo guardar el terreno del lote.');
    }
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    setBulkLoading(true);
    try {
      const payload = {
        cantidad: Number(bulkForm.cantidad),
        peso_promedio: Number(bulkForm.peso_promedio),
        raza: bulkForm.raza,
        sexo: bulkForm.sexo,
        prefijo_arete: bulkForm.prefijo_arete.trim(),
      };
      const res = await lotsService.bulkCreateAnimals(id, payload);
      setShowBulkModal(false);
      setBulkForm({ cantidad: '10', peso_promedio: '350', raza: 'Nelore', sexo: 'Macho', prefijo_arete: '' });
      setToastMsg(res.data?.message || `Se han registrado ${payload.cantidad} animales exitosamente`);
      setTimeout(() => setToastMsg(null), 4000);
      await fetchLotStats();
    } catch (err) {
      console.error('Error en carga masiva:', err);
      alert(err.response?.data?.error || 'No se pudo completar la carga masiva de animales.');
    } finally {
      setBulkLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-xs font-semibold">Cargando detalle del lote #{id}...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 max-w-md mx-auto text-center mt-6">
        <div className="p-6 rounded-2xl bg-white shadow-sm border border-gray-100 flex flex-col items-center gap-3">
          <AlertCircle size={32} className="text-amber-500" />
          <h2 className="text-base font-bold text-gray-800">Lote no disponible</h2>
          <p className="text-gray-500 text-xs">{error || 'El lote no existe o fue eliminado.'}</p>
          <button onClick={() => navigate('/lots')} className="btn btn-primary text-xs flex items-center gap-2">
            <ArrowLeft size={14} /> Volver a Lotes
          </button>
        </div>
      </div>
    );
  }

  const { lote, stats, animales } = data;

  // Colores para estados del lote
  const lotStatusColors = {
    PLANIFICADO: 'bg-blue-100 text-blue-800 border-blue-200',
    ACTIVO: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    FINALIZADO: 'bg-amber-100 text-amber-800 border-amber-200',
    CERRADO: 'bg-gray-100 text-gray-600 border-gray-200',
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

      {/* ── A. HEADER DEL LOTE ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <Link
            to="/lots"
            className="w-9 h-9 rounded-xl bg-white border border-gray-200 shadow-sm text-gray-600 hover:text-emerald-700 hover:border-emerald-300 flex items-center justify-center transition-all shrink-0 cursor-pointer"
            title="Volver a Lotes"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Lote {lote.codigo}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${lotStatusColors[lote.estado] || 'bg-gray-100 text-gray-600'}`}>
                {lote.estado}
              </span>
              {lote.corral && (
                <span className="text-[11px] text-gray-400 font-medium">
                  Corral: {lote.corral}
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-tight mt-0.5">
              {lote.nombre}
            </h1>
          </div>
        </div>

        {/* Acciones y Fecha de inicio */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {lote.fecha_inicio && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 text-xs font-semibold">
              <Calendar size={13} className="text-emerald-700" />
              <span>Inicio: {lote.fecha_inicio}</span>
            </div>
          )}

          <button
            onClick={fetchLotStats}
            className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-emerald-700 hover:border-emerald-300 shadow-sm flex items-center justify-center transition-all cursor-pointer"
            title="Actualizar datos"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* ── B. TARJETAS DE RESUMEN (GRID 4x1 o 2x2) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {/* Tarjeta 1: Población (Total, Vivos, Vendidos, Muertos) */}
        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Población Total</span>
            <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Beef size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">
              {stats.total_animales} <span className="text-xs font-bold text-gray-400">cab</span>
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-[10px] font-bold flex-wrap">
              <span className="text-emerald-600">● {stats.vivos} Vivos</span>
              <span className="text-blue-600">● {stats.vendidos} Vendidos</span>
              <span className="text-rose-600">● {stats.muertos} Muertos</span>
            </div>
          </div>
        </div>

        {/* Tarjeta 2: Peso Promedio */}
        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Peso Promedio</span>
            <div className="w-6 h-6 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
              <Scale size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">
              {stats.peso_promedio.toFixed(1)} <span className="text-xs font-bold text-gray-500">kg</span>
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">
              Biomasa: {stats.peso_total.toLocaleString()} kg
            </span>
          </div>
        </div>

        {/* Tarjeta 3: GMD Promedio */}
        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">GMD Promedio</span>
            <div className="w-6 h-6 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600">
              <TrendingUp size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-violet-700 leading-none">
              +{stats.gmd_promedio} <span className="text-xs font-bold text-violet-400">kg/d</span>
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Ganancia Diaria</span>
          </div>
        </div>

        {/* Tarjeta 4: Costo Acumulado */}
        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Costo Acumulado</span>
            <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <DollarSign size={13} />
            </div>
          </div>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">
              Bs {stats.costo_total_acumulado.toLocaleString()}
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">
              Compra + Ración + Sanidad
            </span>
          </div>
        </div>
      </div>

      {/* ── B2. MAPA SATELITAL DEL POTRERO Y CAPACIDAD DE CARGA ── */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight flex items-center gap-2 m-0">
              <MapPin size={17} className="text-emerald-600" />
              Geolocalización y Capacidad del Potrero
            </h2>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              Área: <strong>{lote.area_hectares ?? 0} ha</strong> · Tasa de carga: <strong>{lote.stocking_rate ?? 330} cab/ha</strong> · Capacidad estimada: <strong className="text-emerald-700">{Math.round(lote.cattle_capacity ?? 0)} cabezas</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowMapModal(true)}
            className="btn btn-primary text-xs py-2 px-4 w-full sm:w-auto"
          >
            <MapPin size={15} />
            <span>{lote.polygon ? 'Editar Mapa del Potrero' : 'Dibujar Potrero en Mapa'}</span>
          </button>
        </div>

        {lote.polygon ? (
          <div className="space-y-3">
            <MapDrawer
              key={JSON.stringify(lote.polygon)}
              readOnly
              initialPolygon={lote.polygon}
              initialStockingRate={lote.stocking_rate}
              height="260px"
            />

            {lote.design_recommendations && lote.design_recommendations.corrales_recomendados > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    División en Corrales (50–100 cab)
                  </span>
                  <span className="block text-sm font-bold text-slate-900 mt-0.5">
                    {lote.design_recommendations.corrales_recomendados}{' '}
                    {lote.design_recommendations.corrales_recomendados === 1 ? 'corral' : 'corrales'} (~{lote.design_recommendations.cabezas_por_corral} cab/corral)
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Agrupar por peso y tamaño similar para evitar peleas
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Frente de Comedero (40–50 cm/cab)
                  </span>
                  <span className="block text-sm font-bold text-slate-900 mt-0.5">
                    {lote.design_recommendations.comedero_min_m} – {lote.design_recommendations.comedero_max_m} m lineales
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Permite alimentación simultánea sin competencia
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Bebederos (5–8 cm/cab)
                  </span>
                  <span className="block text-sm font-bold text-slate-900 mt-0.5">
                    {lote.design_recommendations.bebedero_min_m} – {lote.design_recommendations.bebedero_max_m} m lineales
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Agua limpia y fresca disponible las 24 horas
                  </span>
                </div>
              </div>
            )}

            {lote.cattle_capacity > 0 && stats.vivos > lote.cattle_capacity && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 flex items-center gap-2.5 text-xs text-amber-900">
                <AlertCircle size={16} className="text-amber-600 shrink-0" />
                <span>
                  <strong>Alerta de sobrecarga:</strong> Este lote tiene <strong>{stats.vivos}</strong> animales vivos y su capacidad estimada es de <strong>{Math.round(lote.cattle_capacity)}</strong> cabezas. Considera dividir en corrales o ajustar la tasa de carga.
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-2">
            <MapPin size={28} className="mx-auto text-slate-400" />
            <p className="text-xs text-slate-500 m-0">
              Este lote aún no tiene un polígono trazado sobre el mapa satelital.
            </p>
          </div>
        )}
      </div>

      {/* Modal Editor de Mapa Satelital */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl p-4 sm:p-6 space-y-4 shadow-2xl max-h-[95vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="font-sans text-lg font-bold text-slate-900 m-0">
                  Delimitar Potrero — {lote.nombre}
                </h3>
                <p className="text-xs text-slate-500 m-0">
                  Marca los vértices del terreno en el mapa satelital para calcular hectáreas y capacidad.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <MapDrawer
              initialPolygon={lote.polygon}
              initialStockingRate={lote.stocking_rate}
              onSave={handleSaveGeofence}
              height="440px"
            />
          </div>
        </div>
      )}

      {/* ── C. LISTA DE ANIMALES DEL LOTE ── */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sm:p-4 flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3 pb-2 border-b border-gray-100">
          <div>
            <h2 className="text-sm sm:text-base font-black text-gray-900 tracking-tight">
              Animales Asignados al Lote
            </h2>
            <p className="text-[11px] text-gray-400">
              Monitorea el peso actual y actualiza el estado (Vivo, Vendido, Muerto) rápidamente.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
              {animales.length} cabezas
            </span>
            <Link
              to="/livestock"
              className="btn btn-outline text-xs py-1.5 px-3 flex items-center gap-1"
            >
              <Plus size={14} /> Nuevo Animal
            </Link>
            <button
              type="button"
              onClick={() => setShowBulkModal(true)}
              className="btn btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 cursor-pointer"
            >
              <Layers size={14} /> + Carga Masiva
            </button>
          </div>
        </div>

        {/* Modal de Carga Masiva de Animales */}
        {showBulkModal && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 m-0">Carga Masiva de Animales</h3>
                  <p className="text-xs text-slate-500 m-0">Registrar lote completo en {lote.nombre}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowBulkModal(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleBulkSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cantidad de animales *</label>
                    <input
                      type="number"
                      min="1"
                      max="500"
                      required
                      value={bulkForm.cantidad}
                      onChange={(e) => setBulkForm({ ...bulkForm, cantidad: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Peso Promedio (kg) *</label>
                    <input
                      type="number"
                      step="0.01"
                      min="1"
                      required
                      value={bulkForm.peso_promedio}
                      onChange={(e) => setBulkForm({ ...bulkForm, peso_promedio: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Raza *</label>
                    <select
                      value={bulkForm.raza}
                      onChange={(e) => setBulkForm({ ...bulkForm, raza: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Nelore">Nelore</option>
                      <option value="Brahman">Brahman</option>
                      <option value="Angus">Angus</option>
                      <option value="Brangus">Brangus</option>
                      <option value="Gyr">Gyr</option>
                      <option value="Criollo">Criollo</option>
                      <option value="Mestizo">Mestizo</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Sexo *</label>
                    <select
                      value={bulkForm.sexo}
                      onChange={(e) => setBulkForm({ ...bulkForm, sexo: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Macho">Macho</option>
                      <option value="Hembra">Hembra</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prefijo de Arete <span className="text-slate-400 font-normal">(Opcional, ej. N-)</span>
                  </label>
                  <input
                    type="text"
                    placeholder={`Ej. N- (por defecto ${lote.codigo}-)`}
                    value={bulkForm.prefijo_arete}
                    onChange={(e) => setBulkForm({ ...bulkForm, prefijo_arete: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(false)}
                    className="btn btn-outline w-full sm:w-auto min-h-[44px] text-xs py-2 px-4"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={bulkLoading}
                    className="btn btn-primary w-full sm:w-auto min-h-[44px] text-xs py-2 px-4 cursor-pointer"
                  >
                    {bulkLoading ? 'Registrando...' : 'Guardar Carga Masiva'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {animales.length === 0 ? (
          <div className="text-center py-10 text-gray-400 flex flex-col items-center gap-2">
            <Beef size={36} className="text-gray-300 stroke-1" />
            <p className="text-xs font-bold text-gray-600">No hay animales registrados en este lote.</p>
            <Link to="/livestock" className="btn btn-outline text-xs mt-1">
              Asignar animales en Padrón
            </Link>
          </div>
        ) : (
          <>
            {/* ── VISTA MÓVIL NATIVA (TARJETAS TÁCTILES) ── */}
            <div className="mobile-card-feed md:hidden">
              {animales.map((a) => {
                const isAlive = a.status === 'ALIVE' || a.estado === 'ACTIVO';
                const isSold = a.status === 'SOLD' || a.estado === 'VENDIDO';
                const isDead = a.status === 'DEAD' || a.estado === 'MUERTO';

                return (
                  <div key={a.id} className="mobile-data-card">
                    <div className="mobile-card-header">
                      <Link
                        to={`/animal/${a.arete}`}
                        className="text-base font-extrabold text-emerald-800 flex items-center gap-1"
                      >
                        <span>#{a.arete}</span>
                        <ArrowUpRight size={14} />
                      </Link>
                      {isAlive && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          ● Vivo
                        </span>
                      )}
                      {isSold && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
                          ● Vendido
                        </span>
                      )}
                      {isDead && (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                          ● Muerto
                        </span>
                      )}
                    </div>

                    <div className="mobile-card-metrics">
                      <div className="mobile-metric-item">
                        <span className="mobile-metric-label">Raza</span>
                        <span className="mobile-metric-val text-sm">{a.raza}</span>
                      </div>
                      <div className="mobile-metric-item">
                        <span className="mobile-metric-label">Peso / GMD</span>
                        <span className="mobile-metric-val text-sm">
                          {a.peso_actual} kg{' '}
                          {a.gmd_actual > 0 && (
                            <span className="text-teal-700 font-mono text-xs">(+{a.gmd_actual})</span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleStatusChange(a.id, a.arete, 'ALIVE')}
                        disabled={isAlive || updatingId === a.id}
                        className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
                          isAlive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-700 active:bg-emerald-50'
                        }`}
                      >
                        Vivo
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(a.id, a.arete, 'SOLD')}
                        disabled={isSold || updatingId === a.id}
                        className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
                          isSold
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-700 active:bg-blue-50'
                        }`}
                      >
                        Vendido
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(a.id, a.arete, 'DEAD')}
                        disabled={isDead || updatingId === a.id}
                        className={`min-h-[40px] rounded-xl text-xs font-bold transition-all ${
                          isDead
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-100 text-slate-700 active:bg-rose-50'
                        }`}
                      >
                        Baja
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── TABLA DE ANIMALES DEL LOTE (ESCRITORIO) ── */}
            <div className="hidden md:block overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4">
              <table className="w-full text-left text-xs sm:text-sm min-w-[560px]">
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-gray-400 border-b border-gray-100">
                    <th className="py-2.5 px-2.5">Arete</th>
                    <th className="py-2.5 px-2.5">Raza</th>
                    <th className="py-2.5 px-2.5">Peso Actual</th>
                    <th className="py-2.5 px-2.5">GMD</th>
                    <th className="py-2.5 px-2.5 text-center">Estado Actual</th>
                    <th className="py-2.5 px-2.5 text-right">Cambiar Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {animales.map((a) => {
                    const isAlive = a.status === 'ALIVE' || a.estado === 'ACTIVO';
                    const isSold = a.status === 'SOLD' || a.estado === 'VENDIDO';
                    const isDead = a.status === 'DEAD' || a.estado === 'MUERTO';

                    return (
                      <tr key={a.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="py-3 px-2.5 font-bold">
                          <Link
                            to={`/animal/${a.arete}`}
                            className="text-emerald-800 hover:text-emerald-950 font-extrabold flex items-center gap-0.5 group"
                            title="Ver expediente individual"
                          >
                            <span>#{a.arete}</span>
                            <ArrowUpRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        </td>

                        <td className="py-3 px-2.5 text-gray-500 font-medium text-xs">
                          {a.raza}
                        </td>

                        <td className="py-3 px-2.5 font-bold text-gray-900">
                          {a.peso_actual} <span className="text-[10px] text-gray-400 font-normal">kg</span>
                        </td>

                        <td className="py-3 px-2.5 font-mono font-bold text-xs">
                          {a.gmd_actual > 0 ? (
                            <span className="text-teal-700">+{a.gmd_actual} kg/d</span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>

                        <td className="py-3 px-2.5 text-center">
                          {isAlive && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              ● Vivo
                            </span>
                          )}
                          {isSold && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                              ● Vendido
                            </span>
                          )}
                          {isDead && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                              ● Muerto
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-2.5 text-right">
                          <div className="inline-flex items-center gap-1 justify-end">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(a.id, a.arete, 'ALIVE')}
                              disabled={isAlive || updatingId === a.id}
                              className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                                isAlive
                                  ? 'bg-emerald-600 text-white cursor-default'
                                  : 'bg-gray-100 text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer'
                              }`}
                              title="Marcar como Vivo / Activo"
                            >
                              Vivo
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(a.id, a.arete, 'SOLD')}
                              disabled={isSold || updatingId === a.id}
                              className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                                isSold
                                  ? 'bg-blue-600 text-white cursor-default'
                                  : 'bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-700 cursor-pointer'
                              }`}
                              title="Marcar como Vendido"
                            >
                              Vendido
                            </button>

                            <button
                              type="button"
                              onClick={() => handleStatusChange(a.id, a.arete, 'DEAD')}
                              disabled={isDead || updatingId === a.id}
                              className={`px-2 py-1 rounded text-[11px] font-bold transition-all ${
                                isDead
                                  ? 'bg-rose-600 text-white cursor-default'
                                  : 'bg-gray-100 text-gray-600 hover:bg-rose-50 hover:text-rose-700 cursor-pointer'
                              }`}
                              title="Marcar como Muerto / Baja"
                            >
                              Baja
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
