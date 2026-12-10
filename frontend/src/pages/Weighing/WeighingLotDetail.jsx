import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Scale, TrendingUp, TrendingDown, Minus,
  RefreshCw, CheckCircle2, AlertCircle, Award, AlertTriangle,
  Save, Calendar, Beef, Plus, ArrowUpRight, Check
} from 'lucide-react';
import { lotsService, weighingsService } from '../../services/api';
import Modal from '../../components/Modal';

export default function WeighingLotDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para nuevos pesos ingresados en la tabla: { [animalId]: string/number }
  const [newWeights, setNewWeights] = useState({});
  const [weighDate, setWeighDate] = useState(new Date().toISOString().split('T')[0]);
  const [metaGmd, setMetaGmd] = useState('1.000');

  // Estado para guardar
  const [savingId, setSavingId] = useState(null);
  const [savingBatch, setSavingBatch] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState(null);

  // Modal de Pesaje Masivo Rápido
  const [showBatchModal, setShowBatchModal] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await lotsService.getWeighingDetail(id);
      setDetail(res.data);
    } catch (err) {
      console.error('Error al obtener detalle del lote:', err);
      setError('No se pudo cargar la información del lote.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleWeightInputChange = (animalId, value) => {
    setNewWeights((prev) => ({
      ...prev,
      [animalId]: value,
    }));
  };

  // Guardar pesaje individual
  const handleSaveSingle = async (animal) => {
    const rawVal = newWeights[animal.id];
    if (!rawVal || isNaN(Number(rawVal)) || Number(rawVal) <= 0) {
      alert('Ingresa un peso válido para el arete #' + animal.arete);
      return;
    }

    setSavingId(animal.id);
    try {
      await weighingsService.create({
        animal: animal.id,
        fecha: weighDate,
        peso_actual: parseFloat(rawVal),
        meta_gmd: parseFloat(metaGmd) || 1.0,
      });

      setNewWeights((prev) => {
        const copy = { ...prev };
        delete copy[animal.id];
        return copy;
      });

      setSaveSuccessMsg(`Pesaje #${animal.arete} guardado.`);
      setTimeout(() => setSaveSuccessMsg(null), 2500);

      await fetchDetail();
    } catch (err) {
      console.error('Error al registrar pesaje', err);
      alert('Error al registrar pesaje.');
    } finally {
      setSavingId(null);
    }
  };

  // Guardar todos los pesos ingresados
  const handleSaveAllEntered = async () => {
    const animalIdsWithWeight = Object.keys(newWeights).filter(
      (aid) => newWeights[aid] && !isNaN(Number(newWeights[aid])) && Number(newWeights[aid]) > 0
    );

    if (animalIdsWithWeight.length === 0) {
      alert('Ingresa al menos un peso nuevo para guardar.');
      return;
    }

    setSavingBatch(true);
    let successCount = 0;

    for (const aid of animalIdsWithWeight) {
      try {
        await weighingsService.create({
          animal: parseInt(aid, 10),
          fecha: weighDate,
          peso_actual: parseFloat(newWeights[aid]),
          meta_gmd: parseFloat(metaGmd) || 1.0,
        });
        successCount++;
      } catch (err) {
        console.error('Error al guardar pesaje para animal ID', aid, err);
      }
    }

    setSavingBatch(false);
    setNewWeights({});
    setSaveSuccessMsg(`¡${successCount} pesaje(s) registrados con éxito!`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);

    await fetchDetail();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-xs font-semibold">Cargando lote #{id}...</p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="p-6 max-w-md mx-auto text-center mt-6">
        <div className="p-6 rounded-2xl bg-white shadow-sm border border-gray-100 flex flex-col items-center gap-3">
          <AlertCircle size={32} className="text-amber-500" />
          <h2 className="text-base font-bold text-gray-800">Lote no disponible</h2>
          <p className="text-gray-500 text-xs">{error || 'El lote no existe o fue eliminado.'}</p>
          <button onClick={() => navigate('/weighing')} className="btn btn-primary text-xs flex items-center gap-2">
            <ArrowLeft size={14} /> Volver a Lotes
          </button>
        </div>
      </div>
    );
  }

  const { lote, animales, top_mejores, top_bajo_peso } = detail;
  const pendingCount = Object.keys(newWeights).filter(
    (k) => newWeights[k] && !isNaN(Number(newWeights[k])) && Number(newWeights[k]) > 0
  ).length;

  return (
    <div className="flex flex-col gap-4 pb-16 max-w-7xl mx-auto w-full px-2 sm:px-4">
      {/* ── NOTIFICACIÓN TOAST ── */}
      {saveSuccessMsg && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-lg flex items-center gap-2">
          <CheckCircle2 size={16} />
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* ── CABECERA COMPACTA ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          <Link
            to="/weighing"
            className="w-9 h-9 rounded-xl bg-white border border-gray-200 shadow-sm text-gray-600 hover:text-emerald-700 hover:border-emerald-300 flex items-center justify-center transition-all shrink-0 cursor-pointer"
            title="Volver a lista de lotes"
          >
            <ArrowLeft size={18} />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {lote.codigo}
              </span>
              <span className="text-[11px] text-gray-400 font-medium">
                {lote.corral ? `Corral ${lote.corral}` : 'Sin corral'}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight leading-tight">
              {lote.nombre}
            </h1>
          </div>
        </div>

        {/* Acciones principales cabecera */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            onClick={() => setShowBatchModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Plus size={15} />
            <span>Pesaje Masivo</span>
          </button>
          <button
            onClick={fetchDetail}
            className="w-9 h-9 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-emerald-700 hover:border-emerald-300 shadow-sm flex items-center justify-center transition-all cursor-pointer"
            title="Actualizar datos"
          >
            <RefreshCw size={15} />
          </button>
        </div>
      </div>

      {/* ── RESUMEN MÉTRICO DEL LOTE (4 CARDS HORIZONTALES Y COMPACTAS) ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Población Activa</span>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">{lote.total_animales}</span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Cabezas</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Biomasa Acumulada</span>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-emerald-800 leading-none">
              {lote.total_weight.toLocaleString()} <span className="text-xs font-bold text-emerald-600">kg</span>
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Total lote</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">Peso Promedio</span>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-gray-900 leading-none">
              {lote.avg_weight.toFixed(1)} <span className="text-xs font-bold text-gray-500">kg</span>
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Por cabeza</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-3 sm:p-3.5 border border-gray-100 flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-gray-400">GMD Promedio</span>
          <div className="mt-1">
            <span className="text-xl sm:text-2xl font-black text-teal-700 leading-none">
              +{lote.avg_gmd} <span className="text-xs font-bold text-teal-400">kg/d</span>
            </span>
            <span className="text-[10px] text-gray-400 block font-medium mt-0.5">Ganancia Diaria</span>
          </div>
        </div>
      </div>

      {/* ── BARRA DE HERRAMIENTAS DE PESAJE (COMPACTA) ── */}
      <div className="bg-white border border-gray-100 rounded-2xl p-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar size={15} className="text-emerald-700 shrink-0" />
          <span className="text-xs font-bold text-gray-700 shrink-0">Fecha de sesión:</span>
          <input
            type="date"
            value={weighDate}
            onChange={(e) => setWeighDate(e.target.value)}
            className="px-2.5 py-1 rounded-lg border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-gray-50"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {pendingCount > 0 ? (
            <button
              type="button"
              onClick={handleSaveAllEntered}
              disabled={savingBatch}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {savingBatch ? <RefreshCw size={13} className="animate-spin" /> : <Save size={13} />}
              <span>Guardar Todos ({pendingCount})</span>
            </button>
          ) : (
            <span className="text-[11px] text-gray-400 italic">
              Escribe un peso nuevo en la tabla para registrar
            </span>
          )}
        </div>
      </div>

      {/* ── CUERPO PRINCIPAL: TABLA + RANKINGS ── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 items-start">

        {/* COLUMNA IZQUIERDA (2/3): TABLA DE ANIMALES */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-3 sm:p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
            <div>
              <h2 className="text-sm sm:text-base font-black text-gray-900 tracking-tight">Animales del Lote</h2>
              <p className="text-[11px] text-gray-400">Ingresa el peso nuevo y presiona guardar.</p>
            </div>
            <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2.5 py-0.5 rounded-full">
              {animales.length} cabezas
            </span>
          </div>

          {animales.length === 0 ? (
            <div className="text-center py-10 text-gray-400 flex flex-col items-center gap-2">
              <Beef size={36} className="text-gray-300 stroke-1" />
              <p className="text-xs font-bold text-gray-600">Este lote no tiene animales asignados.</p>
              <Link to="/livestock" className="btn btn-outline text-xs mt-1">
                Ir a Padrón
              </Link>
            </div>
          ) : (
            <>
              {/* ── VISTA MÓVIL NATIVA DE PESAJE ── */}
              <div className="mobile-card-feed md:hidden">
                {animales.map((a) => {
                  const currentEntered = newWeights[a.id] || '';
                  const hasInput = currentEntered !== '' && !isNaN(Number(currentEntered)) && Number(currentEntered) > 0;
                  const diffWithLast = hasInput ? parseFloat(currentEntered) - a.ultimo_peso : null;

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
                        <span className="text-xs font-semibold text-slate-500">{a.raza}</span>
                      </div>

                      <div className="mobile-card-metrics">
                        <div className="mobile-metric-item">
                          <span className="mobile-metric-label">Último Peso</span>
                          <span className="mobile-metric-val">{a.ultimo_peso} kg</span>
                        </div>
                        <div className="mobile-metric-item">
                          <span className="mobile-metric-label">GMD Actual</span>
                          <span className="mobile-metric-val text-teal-700 font-mono">
                            {a.gmd_actual > 0 ? `+${a.gmd_actual} kg/d` : '—'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="number"
                          step="0.5"
                          min="50"
                          inputMode="decimal"
                          placeholder="Peso nuevo (kg)"
                          value={currentEntered}
                          onChange={(e) => handleWeightInputChange(a.id, e.target.value)}
                          className={`flex-1 min-h-[44px] px-3 rounded-xl border text-base font-bold text-center ${
                            hasInput ? 'border-emerald-500 bg-emerald-50/70 text-emerald-950' : 'border-gray-200 bg-white'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveSingle(a)}
                          disabled={!hasInput || savingId === a.id}
                          className={`min-h-[44px] px-4 rounded-xl text-xs font-bold shrink-0 ${
                            hasInput
                              ? 'bg-emerald-600 text-white shadow-sm cursor-pointer'
                              : 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                          }`}
                        >
                          {savingId === a.id ? <RefreshCw size={14} className="animate-spin" /> : 'Guardar'}
                        </button>
                      </div>

                      {diffWithLast !== null && (
                        <p className={`text-xs font-bold m-0 ${diffWithLast >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                          Diferencia: {diffWithLast > 0 ? `+${diffWithLast.toFixed(1)}` : diffWithLast.toFixed(1)} kg
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* ── TABLA ESCRITORIO ── */}
              <div className="hidden md:block overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4">
              <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-gray-400 border-b border-gray-100">
                    <th className="py-2 px-2.5">Arete</th>
                    <th className="py-2 px-2.5">Raza</th>
                    <th className="py-2 px-2.5">Último Peso</th>
                    <th className="py-2 px-2.5">Tendencia</th>
                    <th className="py-2 px-2.5">GMD</th>
                    <th className="py-2 px-2.5 text-center">Peso Nuevo (kg)</th>
                    <th className="py-2 px-2.5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {animales.map((a) => {
                    const currentEntered = newWeights[a.id] || '';
                    const hasInput = currentEntered !== '' && !isNaN(Number(currentEntered)) && Number(currentEntered) > 0;
                    const diffWithLast = hasInput ? parseFloat(currentEntered) - a.ultimo_peso : null;

                    return (
                      <tr key={a.id} className="hover:bg-gray-50/70 transition-colors">
                        {/* Arete con enlace */}
                        <td className="py-2.5 px-2.5">
                          <Link
                            to={`/animal/${a.arete}`}
                            className="font-extrabold text-emerald-800 hover:text-emerald-950 flex items-center gap-0.5 group"
                            title="Ver historial"
                          >
                            <span>#{a.arete}</span>
                            <ArrowUpRight size={11} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        </td>

                        {/* Raza */}
                        <td className="py-2.5 px-2.5 text-gray-500 font-medium text-xs">
                          {a.raza}
                        </td>

                        {/* Último Peso */}
                        <td className="py-2.5 px-2.5 font-bold text-gray-900">
                          {a.ultimo_peso} <span className="text-[10px] text-gray-400 font-normal">kg</span>
                          <span className="block text-[9px] text-gray-400 font-normal">{a.fecha_ultimo_pesaje}</span>
                        </td>

                        {/* Tendencia */}
                        <td className="py-2.5 px-2.5">
                          {a.tendencia === 'UP' ? (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 text-emerald-800">
                              <TrendingUp size={10} /> Subió
                            </span>
                          ) : a.tendencia === 'DOWN' ? (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-rose-100 text-rose-800">
                              <TrendingDown size={10} /> Bajó
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-gray-100 text-gray-600">
                              <Minus size={10} /> Inicial
                            </span>
                          )}
                        </td>

                        {/* GMD Actual */}
                        <td className="py-2.5 px-2.5 font-mono font-bold text-xs">
                          {a.gmd_actual > 0 ? (
                            <span className="text-teal-700">+{a.gmd_actual}</span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>

                        {/* Input para Nuevo Peso */}
                        <td className="py-2.5 px-2.5 text-center">
                          <div className="inline-flex items-center gap-1.5 justify-center">
                            <input
                              type="number"
                              step="0.5"
                              min="50"
                              inputMode="decimal"
                              placeholder="Ej: 320"
                              value={currentEntered}
                              onChange={(e) => handleWeightInputChange(a.id, e.target.value)}
                              className={`w-24 sm:w-28 px-2 py-1.5 rounded-xl border text-sm font-bold text-center focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all min-h-[40px] ${
                                hasInput
                                  ? 'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-black ring-2 ring-emerald-500/20'
                                  : 'border-gray-200 bg-white text-gray-800'
                              }`}
                            />
                            {diffWithLast !== null && (
                              <span
                                className={`text-[11px] font-black shrink-0 ${
                                  diffWithLast > 0 ? 'text-emerald-600' : diffWithLast < 0 ? 'text-rose-600' : 'text-gray-400'
                                }`}
                              >
                                {diffWithLast > 0 ? `+${diffWithLast.toFixed(1)}` : `${diffWithLast.toFixed(1)}`}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Botón individual de guardar */}
                        <td className="py-2.5 px-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleSaveSingle(a)}
                            disabled={!hasInput || savingId === a.id}
                            className={`px-3 py-1.5 min-h-[40px] rounded-xl text-xs font-bold transition-all active:scale-95 ${
                              hasInput
                                ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm cursor-pointer'
                                : 'bg-gray-100 text-gray-300 border border-gray-200 cursor-not-allowed'
                            }`}
                          >
                            {savingId === a.id ? (
                              <RefreshCw size={14} className="animate-spin" />
                            ) : (
                              'Guardar'
                            )}
                          </button>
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

        {/* COLUMNA DERECHA (1/3): RANKINGS DE RENDIMIENTO COMPACTOS */}
        <div className="flex flex-col gap-3">

          {/* 🏆 TOP 3 MEJORES ANIMALES */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3.5 flex flex-col">
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-gray-100">
              <div className="w-6 h-6 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
                <Award size={14} />
              </div>
              <div>
                <h3 className="text-xs font-black text-gray-900 leading-tight">Top 3 Rendimiento</h3>
                <p className="text-[10px] text-gray-400">Mayor GMD y ganancia</p>
              </div>
            </div>

            {top_mejores.length === 0 ? (
              <p className="text-[11px] text-gray-400 italic py-2 text-center">Sin pesajes registrados.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {top_mejores.map((m, idx) => (
                  <div key={m.id} className="py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-50 text-amber-700 font-black text-[10px] flex items-center justify-center shrink-0 border border-amber-200">
                        {idx + 1}
                      </span>
                      <div>
                        <Link
                          to={`/animal/${m.arete}`}
                          className="font-extrabold text-xs text-gray-900 hover:text-emerald-700"
                        >
                          Arete #{m.arete}
                        </Link>
                        <span className="block text-[10px] text-gray-400">{m.raza} · {m.ultimo_peso} kg</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-teal-700 block">
                        +{m.gmd_actual} kg/d
                      </span>
                      <span className="text-[10px] font-bold text-emerald-600">
                        +{m.ganancia_total} kg tot.
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ⚠️ TOP 3 BAJO PESO */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3.5 flex flex-col">
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-gray-100">
              <div className="w-6 h-6 rounded-lg bg-rose-100 flex items-center justify-center text-rose-700">
                <AlertTriangle size={14} />
              </div>
              <div>
                <h3 className="text-xs font-black text-gray-900 leading-tight">Top 3 Bajo Peso</h3>
                <p className="text-[10px] text-gray-400">Menor peso actual</p>
              </div>
            </div>

            {top_bajo_peso.length === 0 ? (
              <p className="text-[11px] text-gray-400 italic py-2 text-center">Sin pesajes registrados.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {top_bajo_peso.map((b, idx) => (
                  <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-rose-50 text-rose-700 font-black text-[10px] flex items-center justify-center shrink-0 border border-rose-200">
                        {idx + 1}
                      </span>
                      <div>
                        <Link
                          to={`/animal/${b.arete}`}
                          className="font-extrabold text-xs text-gray-900 hover:text-emerald-700"
                        >
                          Arete #{b.arete}
                        </Link>
                        <span className="block text-[10px] text-gray-400">{b.raza}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-rose-700 block">
                        {b.ultimo_peso} kg
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {b.gmd_actual > 0 ? `+${b.gmd_actual} kg/d` : 'Inicial'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── MODAL: PESAJE MASIVO ── */}
      {showBatchModal && (
        <Modal
          title={`Pesaje Masivo — ${lote.nombre}`}
          onClose={() => setShowBatchModal(false)}
          size="md"
        >
          <BatchLotForm
            lote={lote}
            onClose={() => setShowBatchModal(false)}
            onSuccess={async () => {
              setShowBatchModal(false);
              await fetchDetail();
              setSaveSuccessMsg('Pesaje masivo registrado exitosamente.');
              setTimeout(() => setSaveSuccessMsg(null), 3000);
            }}
          />
        </Modal>
      )}
    </div>
  );
}

// Formulario Modal de Báscula
function BatchLotForm({ lote, onClose, onSuccess }) {
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [pesoTotal, setPesoTotal] = useState('');
  const [metaGmd, setMetaGmd] = useState('1.000');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!pesoTotal || Number(pesoTotal) <= 0) {
      alert('Ingresa el peso total de la báscula.');
      return;
    }

    setSubmitting(true);
    try {
      await weighingsService.createBatchByLot({
        lote: lote.id,
        fecha,
        peso_total: parseFloat(pesoTotal),
        meta_gmd: parseFloat(metaGmd) || 1.0,
      });
      onSuccess();
    } catch (err) {
      console.error('Error al registrar lote', err);
      alert(err.response?.data?.error || 'Error al registrar pesaje en lote.');
    } finally {
      setSubmitting(false);
    }
  };

  const pesoPromedioCalculado =
    pesoTotal && lote.total_animales > 0 ? (parseFloat(pesoTotal) / lote.total_animales).toFixed(1) : '—';

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-1">
      <p className="text-xs text-gray-500">
        Registra el pesaje conjunto de los <strong>{lote.total_animales} animales</strong> de este lote. Se distribuirá el promedio automáticamente.
      </p>

      <div>
        <label className="text-xs font-bold text-gray-700 block mb-1">Fecha de Pesaje</label>
        <input
          type="date"
          required
          value={fecha}
          onChange={(e) => setFecha(e.target.value)}
          className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-gray-700 block mb-1">Peso Total Báscula (kg)</label>
        <input
          type="number"
          step="0.1"
          required
          placeholder="Ej: 14500"
          value={pesoTotal}
          onChange={(e) => setPesoTotal(e.target.value)}
          className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-base font-black text-gray-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
        <div className="mt-1 text-xs text-emerald-700 font-semibold">
          Peso Promedio: <strong>{pesoPromedioCalculado} kg</strong> por animal
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-gray-700 block mb-1">Meta GMD (kg/día)</label>
        <input
          type="number"
          step="0.05"
          value={metaGmd}
          onChange={(e) => setMetaGmd(e.target.value)}
          className="w-full px-3 py-1.5 rounded-xl border border-gray-200 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500"
        />
      </div>

      <div className="flex gap-2 mt-2">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-outline flex-1 text-xs"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary flex-1 text-xs font-bold flex items-center justify-center gap-1.5"
        >
          {submitting ? <RefreshCw size={13} className="animate-spin" /> : <Save size={13} />}
          <span>Confirmar</span>
        </button>
      </div>
    </form>
  );
}
