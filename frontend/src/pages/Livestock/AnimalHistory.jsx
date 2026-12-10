import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft, Beef, Scale, Stethoscope, DollarSign,
  Calendar, AlertTriangle, ShieldCheck, Printer,
  QrCode, TrendingUp, Layers, Wheat, Clock, CheckCircle2,
  AlertCircle, RefreshCw, Activity, MapPin, Tag, ChevronDown, ChevronUp, Plus, Syringe
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { animalsService, veterinaryService } from '../../services/api';
import Modal from '../../components/Modal';

export default function AnimalHistory() {
  const { arete } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('generales');
  const [showQrModal, setShowQrModal] = useState(false);
  const [expandedTreatments, setExpandedTreatments] = useState({});
  const [doseFormTreatmentId, setDoseFormTreatmentId] = useState(null);
  const [vetProducts, setVetProducts] = useState([]);
  const [savingDose, setSavingDose] = useState(false);
  const [doseForm, setDoseForm] = useState({
    medicamento: '',
    dosis_aplicada: '',
    fecha_aplicacion: new Date().toISOString().slice(0, 10),
    notas: '',
    finalizar: false,
  });

  const toggleTreatmentAccordion = (treatmentId) => {
    setExpandedTreatments((prev) => ({ ...prev, [treatmentId]: !prev[treatmentId] }));
  };

  const openDoseForm = async (treatment) => {
    setDoseFormTreatmentId(treatment.id);
    setExpandedTreatments((prev) => ({ ...prev, [treatment.id]: true }));
    setDoseForm({
      medicamento: treatment.producto_id || '',
      dosis_aplicada: treatment.dosis || '',
      fecha_aplicacion: new Date().toISOString().slice(0, 10),
      notas: '',
      finalizar: false,
    });
    if (vetProducts.length === 0) {
      try {
        const res = await veterinaryService.getProducts();
        setVetProducts(Array.isArray(res.data) ? res.data : (res.data?.results || []));
      } catch (err) {
        console.error('Error cargando productos veterinarios:', err);
      }
    }
  };

  const handleAddDoseSubmit = async (e, treatmentId) => {
    e.preventDefault();
    setSavingDose(true);
    try {
      await veterinaryService.addDose(treatmentId, doseForm);
      setDoseFormTreatmentId(null);
      await fetchHistory();
    } catch (err) {
      console.error('Error registrando nueva dosis:', err);
      alert(err.response?.data?.error || 'No se pudo registrar la nueva dosis.');
    } finally {
      setSavingDose(false);
    }
  };

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await animalsService.getByAreteHistory(arete);
      setData(res.data);
    } catch (err) {
      console.error('Error al cargar historial del animal:', err);
      setError('No se pudo encontrar el historial del animal con arete/ID: ' + arete);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [arete]);

  /* ── LOADING ── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-14 h-14 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400 text-sm font-medium tracking-wide">Cargando expediente #{arete}…</p>
      </div>
    );
  }

  /* ── ERROR ── */
  if (error || !data) {
    return (
      <div className="p-6 max-w-lg mx-auto text-center mt-10">
        <div className="p-8 rounded-3xl bg-white shadow-md flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
            <AlertCircle size={32} className="text-amber-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Animal no encontrado</h2>
          <p className="text-gray-500 text-sm">{error || 'Verifica el número de arete e intenta de nuevo.'}</p>
          <div className="flex gap-3 mt-1 w-full">
            <button onClick={() => navigate('/livestock')} className="btn btn-outline flex-1 flex items-center justify-center gap-2">
              <ArrowLeft size={16} /> Padrón
            </button>
            <button onClick={fetchHistory} className="btn btn-primary flex-1 flex items-center justify-center gap-2">
              <RefreshCw size={16} /> Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { animal, pesajes, tratamientos, costos, alimentacion } = data;
  const qrUrl = `${window.location.origin}/verificar/${encodeURIComponent(animal.arete)}`;
  const tratamientoEnRetiro = tratamientos.find((t) => t.en_retiro);

  const tabs = [
    { id: 'generales',   label: 'Datos',       icon: Beef,        count: null },
    { id: 'pesajes',     label: 'Pesajes',      icon: Scale,       count: pesajes.length },
    { id: 'sanidad',     label: 'Sanidad',      icon: Stethoscope, count: tratamientos.length },
    { id: 'costos',      label: 'Costos',       icon: DollarSign,  count: null },
    { id: 'alimentacion',label: 'Alimentación', icon: Wheat,       count: alimentacion.length },
  ];

  return (
    <div className="flex flex-col gap-0 pb-16 max-w-5xl mx-auto w-full">

      {/* ══════════════════════════════════════════
          HEADER — DEGRADADO PREMIUM
      ══════════════════════════════════════════ */}
      <div className="relative overflow-hidden rounded-3xl mb-5"
        style={{ background: 'linear-gradient(135deg, #16a34a 0%, #065f46 55%, #064e3b 100%)' }}>

        {/* Decoración de fondo */}
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #86efac, transparent)', transform: 'translate(30%, -30%)' }} />
        <div className="absolute bottom-0 left-0 w-40 h-40 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #34d399, transparent)', transform: 'translate(-30%, 30%)' }} />

        <div className="relative p-5 sm:p-7">
          {/* Nav superior */}
          <div className="flex items-center justify-between mb-5">
            <Link
              to="/livestock"
              className="flex items-center gap-2 text-emerald-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center hover:bg-white/25 transition-all">
                <ArrowLeft size={16} />
              </div>
              <span className="hidden sm:inline">Padrón Bovino</span>
            </Link>

            <div className="flex items-center gap-2">
              {/* Badge estado */}
              <span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur ${
                animal.estado === 'ACTIVO'
                  ? 'bg-emerald-400/25 text-emerald-100 border border-emerald-400/40'
                  : animal.estado === 'VENDIDO'
                  ? 'bg-blue-400/25 text-blue-100 border border-blue-400/40'
                  : 'bg-rose-400/25 text-rose-100 border border-rose-400/40'
              }`}>
                {animal.estado}
              </span>

              {/* Botón QR — sutil */}
              <button
                onClick={() => setShowQrModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 backdrop-blur border border-white/25 text-white text-xs font-semibold hover:bg-white/25 transition-all cursor-pointer"
                title="Ver código QR"
              >
                <QrCode size={14} />
                <span className="hidden sm:inline">QR</span>
              </button>

              <button
                onClick={fetchHistory}
                className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur border border-white/20 text-emerald-200 hover:text-white hover:bg-white/25 flex items-center justify-center transition-all cursor-pointer"
                title="Actualizar"
              >
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {/* Identidad del animal */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <p className="text-emerald-300/80 text-xs font-semibold uppercase tracking-widest mb-1">Expediente Bovino</p>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight leading-none mb-2">
                # {animal.arete}
              </h1>
              <div className="flex items-center gap-2 flex-wrap">
                {/* Badge raza — glassmorphism */}
                <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur border border-white/30 text-white text-sm font-bold">
                  {animal.raza}
                </span>
                {animal.lote?.nombre && (
                  <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-medium">
                    <MapPin size={11} />
                    {animal.lote.nombre}
                  </span>
                )}
              </div>
            </div>

            {/* Mini KPI en header */}
            <div className="flex gap-3 sm:gap-4">
              <div className="text-center">
                <p className="text-2xl font-black text-white leading-none">{animal.peso_actual}</p>
                <p className="text-emerald-300 text-[11px] font-semibold mt-0.5">kg actual</p>
              </div>
              <div className="w-px bg-white/20" />
              <div className="text-center">
                <p className="text-2xl font-black text-white leading-none">+{animal.gmd_promedio}</p>
                <p className="text-emerald-300 text-[11px] font-semibold mt-0.5">kg/día</p>
              </div>
              <div className="w-px bg-white/20" />
              <div className="text-center">
                <p className="text-2xl font-black text-white leading-none">{animal.dias_en_finca}</p>
                <p className="text-emerald-300 text-[11px] font-semibold mt-0.5">días</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          BANNER DE SANIDAD — Sutil
      ══════════════════════════════════════════ */}
      {tratamientoEnRetiro ? (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-rose-50 flex items-start gap-3 text-rose-800">
          <div className="w-8 h-8 rounded-xl bg-rose-100 flex items-center justify-center shrink-0 mt-0.5">
            <AlertTriangle size={16} className="text-rose-600" />
          </div>
          <div className="text-xs sm:text-sm leading-relaxed">
            <span className="font-bold text-rose-700 block sm:inline">⚠️ En Período de Retiro Clínico · </span>
            Tratado con <strong>{tratamientoEnRetiro.producto_nombre}</strong>. No apto para faena hasta el{' '}
            <strong>{tratamientoEnRetiro.fecha_apta_faeno}</strong> ({tratamientoEnRetiro.dias_retiro} días restantes).
          </div>
        </div>
      ) : (
        <div className="mb-4 px-4 py-3 rounded-2xl bg-emerald-50 flex items-center gap-3 text-emerald-800">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
            <ShieldCheck size={16} className="text-emerald-600" />
          </div>
          <p className="text-xs sm:text-sm">
            <strong>Sanidad Apta:</strong> Sin tratamientos activos en período de retiro. Apto para faena y comercialización.
          </p>
        </div>
      )}

      {/* ══════════════════════════════════════════
          KPI CARDS — Diseño premium sin bordes grises
      ══════════════════════════════════════════ */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">

        {/* Peso Actual */}
        <div className="bg-white rounded-2xl shadow-md p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center">
            <Scale size={18} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Peso Actual</p>
            <p className="text-2xl font-black text-gray-900 tracking-tight leading-none">{animal.peso_actual} <span className="text-base font-bold text-gray-500">kg</span></p>
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-2">
            +{animal.ganancia_total} kg vs entrada ({animal.peso_entrada} kg)
          </p>
        </div>

        {/* GMD */}
        <div className="bg-white rounded-2xl shadow-md p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-teal-50 flex items-center justify-center">
            <TrendingUp size={18} className="text-teal-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">GMD Promedio</p>
            <p className="text-2xl font-black text-teal-700 tracking-tight leading-none">+{animal.gmd_promedio} <span className="text-base font-bold text-teal-400">kg/d</span></p>
          </div>
          <p className="text-[11px] text-gray-400 font-medium mt-2">Ganancia Media Diaria</p>
        </div>

        {/* Permanencia */}
        <div className="bg-white rounded-2xl shadow-md p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
            <Clock size={18} className="text-violet-500" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Permanencia</p>
            <p className="text-2xl font-black text-gray-900 tracking-tight leading-none">{animal.dias_en_finca} <span className="text-base font-bold text-gray-500">días</span></p>
          </div>
          <p className="text-[11px] text-gray-400 font-medium mt-2">
            Lote: {animal.lote?.nombre || 'Sin lote'}
          </p>
        </div>

        {/* Costo */}
        <div className="bg-white rounded-2xl shadow-md p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-3 right-3 w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center">
            <DollarSign size={18} className="text-amber-500" />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Costo Acumulado</p>
            <p className="text-xl font-black text-gray-900 tracking-tight leading-none">Bs {costos.costo_total_acumulado.toLocaleString()}</p>
          </div>
          <p className="text-[11px] text-gray-400 font-medium mt-2">Compra: Bs {costos.precio_compra.toLocaleString()}</p>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          TABS — Línea inferior elegante
      ══════════════════════════════════════════ */}
      <div className="bg-white rounded-3xl shadow-md overflow-hidden">

        {/* Barra de tabs con scroll táctil suave */}
        <div className="flex overflow-x-auto border-b border-gray-100 px-2 scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch' }}>
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-3.5 sm:px-4 py-3 min-h-[44px] text-xs sm:text-sm font-semibold whitespace-nowrap transition-all cursor-pointer relative border-b-2 active:scale-95 ${
                activeTab === id
                  ? 'border-emerald-600 text-emerald-800 font-bold'
                  : 'border-transparent text-gray-400 hover:text-gray-700'
              }`}
            >
              <Icon size={15} />
              {label}
              {count !== null && count > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  activeTab === id ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
                }`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Contenido de tabs ── */}
        <div className="p-5 sm:p-6">

          {/* ──────── 1. DATOS GENERALES ──────── */}
          {activeTab === 'generales' && (
            <div className="flex flex-col gap-6">
              <div>
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Ficha Técnica</h3>

                {/* Lista de lectura — divide-y */}
                <div className="divide-y divide-gray-100 rounded-2xl overflow-hidden border border-gray-100">
                  {[
                    { label: 'Número de Arete', value: `# ${animal.arete}` },
                    { label: 'Raza o Cruce', value: animal.raza },
                    { label: 'Lote Asignado', value: `${animal.lote?.nombre || 'Sin lote'}${animal.lote?.codigo ? ` (${animal.lote.codigo})` : ''}` },
                    { label: 'Edad Estimada', value: `${animal.edad_meses} meses` },
                    { label: 'Fecha de Ingreso', value: animal.fecha_entrada },
                    { label: 'Días en Confinamiento', value: `${animal.dias_en_finca} días` },
                    { label: 'Peso de Entrada', value: `${animal.peso_entrada} kg` },
                    { label: 'Proveedor / Origen', value: animal.origen || 'No especificado' },
                    { label: 'Precio de Adquisición', value: `${animal.moneda || 'Bs'} ${animal.precio_compra?.toLocaleString()}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex items-center justify-between gap-4 px-4 py-3 bg-white hover:bg-gray-50/50 transition-colors">
                      <span className="text-xs text-gray-400 font-medium shrink-0">{label}</span>
                      <span className="text-sm font-bold text-gray-800 text-right">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Acceso QR — sutil */}
              <div className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                  <QrCode size={20} className="text-emerald-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-gray-800">Código QR de Caravana</p>
                  <p className="text-xs text-gray-400 truncate">Imprimible para identificación en campo</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shrink-0"
                >
                  Abrir QR
                </button>
              </div>
            </div>
          )}

          {/* ──────── 2. PESAJES ──────── */}
          {activeTab === 'pesajes' && (
            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-gray-900">Control Ponderal</h3>
                <p className="text-xs text-gray-400 mt-0.5">Historial cronológico de pesajes y evolución GMD.</p>
              </div>

              {pesajes.length === 0 ? (
                <div className="text-center py-14 flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
                    <Scale size={28} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500">Sin pesajes periódicos</p>
                  <span className="text-xs text-gray-400">Peso inicial al ingreso: {animal.peso_entrada} kg</span>
                </div>
              ) : (
                <>
                  {/* Vista móvil nativa de pesajes */}
                  <div className="mobile-card-feed md:hidden">
                    {pesajes.map((p) => {
                      const cumpleMeta = p.gmd !== null && p.gmd >= p.meta_gmd;
                      return (
                        <div key={p.id} className="mobile-data-card">
                          <div className="mobile-card-header">
                            <span className="text-sm font-bold text-slate-800">{p.fecha}</span>
                            {p.gmd !== null ? (
                              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                cumpleMeta ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                              }`}>
                                {cumpleMeta ? '✓ Meta' : '↓ Bajo'}
                              </span>
                            ) : null}
                          </div>
                          <div className="mobile-card-metrics">
                            <div className="mobile-metric-item">
                              <span className="mobile-metric-label">Peso Actual</span>
                              <span className="mobile-metric-val">{p.peso_actual} kg</span>
                            </div>
                            <div className="mobile-metric-item">
                              <span className="mobile-metric-label">Ganancia / GMD</span>
                              <span className="mobile-metric-val text-emerald-700">
                                {p.ganancia_peso ? `+${p.ganancia_peso} kg` : '—'}{' '}
                                {p.gmd !== null && <span className="font-mono text-xs">(+{p.gmd})</span>}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Vista tabla escritorio */}
                  <div className="hidden md:block overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                    <table className="w-full text-left text-sm min-w-[520px]">
                    <thead>
                      <tr className="text-xs uppercase font-bold text-gray-400">
                        <th className="py-2.5 px-3 pb-3">Fecha</th>
                        <th className="py-2.5 px-3 pb-3">Peso Ant.</th>
                        <th className="py-2.5 px-3 pb-3">Peso Act.</th>
                        <th className="py-2.5 px-3 pb-3">Ganancia</th>
                        <th className="py-2.5 px-3 pb-3">Días</th>
                        <th className="py-2.5 px-3 pb-3">GMD</th>
                        <th className="py-2.5 px-3 pb-3">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {pesajes.map((p) => {
                        const cumpleMeta = p.gmd !== null && p.gmd >= p.meta_gmd;
                        return (
                          <tr key={p.id} className="hover:bg-gray-50/60 transition-colors">
                            <td className="py-3 px-3 font-semibold text-gray-700 text-xs">{p.fecha}</td>
                            <td className="py-3 px-3 text-gray-400 text-xs">{p.peso_anterior ? `${p.peso_anterior} kg` : '—'}</td>
                            <td className="py-3 px-3 font-bold text-gray-900">{p.peso_actual} kg</td>
                            <td className="py-3 px-3 text-emerald-600 font-semibold">{p.ganancia_peso ? `+${p.ganancia_peso} kg` : '—'}</td>
                            <td className="py-3 px-3 text-gray-400 text-xs">{p.dias_periodo ? `${p.dias_periodo}d` : '—'}</td>
                            <td className="py-3 px-3 font-mono font-bold text-gray-900 text-xs">{p.gmd !== null ? `+${p.gmd}` : '—'}</td>
                            <td className="py-3 px-3">
                              {p.gmd !== null ? (
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  cumpleMeta ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {cumpleMeta ? '✓ Meta' : '↓ Bajo'}
                                </span>
                              ) : '—'}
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
          )}

          {/* ──────── 3. SANIDAD ──────── */}
          {activeTab === 'sanidad' && (
            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-gray-900">Tratamientos Veterinarios</h3>
                <p className="text-xs text-gray-400 mt-0.5">Historial clínico, medicamentos y control de retiro.</p>
              </div>

              {tratamientos.length === 0 ? (
                <div className="text-center py-14 flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center">
                    <CheckCircle2 size={28} className="text-emerald-500" />
                  </div>
                  <p className="text-sm font-semibold text-gray-700">Sin historial clínico adverso</p>
                  <span className="text-xs text-gray-400">No se registran enfermedades ni tratamientos para este novillo.</span>
                </div>
              ) : (
                <div className="space-y-3">
                  {tratamientos.map((t) => {
                    const isExpanded = !!expandedTreatments[t.id];
                    const doses = t.dosis_aplicadas && t.dosis_aplicadas.length > 0
                      ? t.dosis_aplicadas
                      : [{
                          id: `init-${t.id}`,
                          medicamento_nombre: t.producto_nombre,
                          dosis_aplicada: t.dosis,
                          fecha_aplicacion: t.fecha_inicio || t.fecha,
                          notas: t.observaciones || 'Aplicación inicial',
                        }];
                    const isEnCurso = t.estado !== 'FINALIZADO';

                    return (
                      <div key={t.id} className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
                        {/* Cabecera de la Tarjeta del Caso Clínico */}
                        <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/70">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-slate-900">
                                Motivo: {t.enfermedad_o_motivo || t.diagnostico}
                              </span>
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                isEnCurso ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                              }`}>
                                Estado: {isEnCurso ? 'En Curso' : 'Finalizado'}
                              </span>
                              {t.en_retiro ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                                  <AlertTriangle size={10} /> En Retiro hasta {t.fecha_apta_faeno}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                                  <ShieldCheck size={10} /> Apto Faeno
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 m-0">
                              Inicio: <strong>{t.fecha_inicio || t.fecha}</strong> · Producto base: <strong>{t.producto_nombre}</strong> · Aplicaciones: <strong>{doses.length}</strong> · Costo: <strong>Bs {t.costo_tratamiento?.toFixed(2)}</strong>
                            </p>
                          </div>

                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
                            <button
                              type="button"
                              onClick={() => openDoseForm(t)}
                              className="w-full sm:w-auto min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                            >
                              <Plus size={14} /> + Registrar Nueva Dosis
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleTreatmentAccordion(t.id)}
                              className="w-full sm:w-auto min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-300 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                            >
                              <span>Ver Dosis / Aplicaciones</span>
                              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            </button>
                          </div>
                        </div>

                        {/* Acordeón: Timeline de Dosis y Mini-formulario */}
                        {isExpanded && (
                          <div className="p-4 border-t border-slate-100 space-y-4 bg-white">
                            {/* Mini-formulario para Nueva Dosis */}
                            {doseFormTreatmentId === t.id && (
                              <form
                                onSubmit={(e) => handleAddDoseSubmit(e, t.id)}
                                className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-3"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                                    <Syringe size={14} /> Nueva Aplicación / Dosis
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setDoseFormTreatmentId(null)}
                                    className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                                  >
                                    Cerrar
                                  </button>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                  <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Medicamento</label>
                                    <select
                                      value={doseForm.medicamento}
                                      onChange={(e) => setDoseForm({ ...doseForm, medicamento: e.target.value })}
                                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                                    >
                                      <option value="">{t.producto_nombre}</option>
                                      {vetProducts.map((vp) => (
                                        <option key={vp.id} value={vp.id}>
                                          {vp.nombre} ({vp.dias_retiro}d retiro)
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Dosis Aplicada *</label>
                                    <input
                                      type="text"
                                      required
                                      placeholder="Ej. 10 ml IM"
                                      value={doseForm.dosis_aplicada}
                                      onChange={(e) => setDoseForm({ ...doseForm, dosis_aplicada: e.target.value })}
                                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">Fecha Aplicación *</label>
                                    <input
                                      type="date"
                                      required
                                      value={doseForm.fecha_aplicacion}
                                      onChange={(e) => setDoseForm({ ...doseForm, fecha_aplicacion: e.target.value })}
                                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                                    />
                                  </div>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                  <input
                                    type="text"
                                    placeholder="Notas u observaciones de esta aplicación (opcional)"
                                    value={doseForm.notas}
                                    onChange={(e) => setDoseForm({ ...doseForm, notas: e.target.value })}
                                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                                  />
                                  <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 font-medium cursor-pointer shrink-0">
                                    <input
                                      type="checkbox"
                                      checked={doseForm.finalizar}
                                      onChange={(e) => setDoseForm({ ...doseForm, finalizar: e.target.checked })}
                                    />
                                    Marcar tratamiento finalizado
                                  </label>
                                  <button
                                    type="submit"
                                    disabled={savingDose}
                                    className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer shrink-0"
                                  >
                                    {savingDose ? 'Guardando...' : 'Guardar Dosis'}
                                  </button>
                                </div>
                              </form>
                            )}

                            {/* Línea de Tiempo (Timeline) de Dosis */}
                            <div className="relative pl-5 border-l-2 border-emerald-200 space-y-3">
                              {doses.map((d, idx) => (
                                <div key={d.id} className="relative">
                                  <span className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-xs" />
                                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                                    <div>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-xs font-bold text-slate-900">
                                          Dosis #{idx + 1}: {d.medicamento_nombre}
                                        </span>
                                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                          {d.dosis_aplicada}
                                        </span>
                                      </div>
                                      {d.notas && <p className="text-[11px] text-slate-500 m-0 mt-0.5">{d.notas}</p>}
                                    </div>
                                    <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1 shrink-0">
                                      <Clock size={12} /> {d.fecha_aplicacion}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ──────── 4. COSTOS ──────── */}
          {activeTab === 'costos' && (
            <div className="flex flex-col gap-5">
              <div>
                <h3 className="text-base font-bold text-gray-900">Estructura Financiera</h3>
                <p className="text-xs text-gray-400 mt-0.5">Composición de costos acumulados del bovino.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-gray-50 flex flex-col gap-1">
                  <span className="text-xs text-gray-400 font-semibold">Inversión Inicial</span>
                  <span className="text-xl font-black text-gray-900">Bs {costos.precio_compra?.toLocaleString()}</span>
                  <span className="text-[11px] text-gray-400">Precio de compra del animal</span>
                </div>
                <div className="p-4 rounded-2xl bg-gray-50 flex flex-col gap-1">
                  <span className="text-xs text-gray-400 font-semibold">Gasto en Sanidad</span>
                  <span className="text-xl font-black text-gray-900">Bs {costos.costo_sanitario_total?.toLocaleString()}</span>
                  <span className="text-[11px] text-gray-400">{tratamientos.length} tratamientos aplicados</span>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-600 flex flex-col gap-1">
                  <span className="text-xs text-emerald-200 font-semibold">Costo Total Acumulado</span>
                  <span className="text-2xl font-black text-white">Bs {costos.costo_total_acumulado?.toLocaleString()}</span>
                  <span className="text-[11px] text-emerald-300">
                    Bs {(costos.costo_total_acumulado / (animal.peso_actual || 1)).toFixed(2)} / kg vivo
                  </span>
                </div>
              </div>

              {costos.detalle_directos?.length > 0 ? (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Gastos Directos Específicos</h4>
                  <div className="divide-y divide-gray-100 rounded-2xl overflow-hidden border border-gray-100">
                    {costos.detalle_directos.map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-4 px-4 py-3 bg-white hover:bg-gray-50/50 transition-colors">
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-gray-700">{c.descripcion}</span>
                          <span className="text-[11px] text-gray-400">{c.fecha} · {c.categoria}</span>
                        </div>
                        <span className="text-sm font-bold text-gray-900 shrink-0">Bs {c.monto?.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic text-center py-4">No hay otros costos directos asignados a este animal.</p>
              )}
            </div>
          )}

          {/* ──────── 5. ALIMENTACIÓN ──────── */}
          {activeTab === 'alimentacion' && (
            <div>
              <div className="mb-4">
                <h3 className="text-base font-bold text-gray-900">Alimentación del Lote</h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Ración del lote <strong className="text-gray-600">{animal.lote?.nombre || 'General'}</strong> aplicable a este novillo.
                </p>
              </div>

              {alimentacion.length === 0 ? (
                <div className="text-center py-14 flex flex-col items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center">
                    <Wheat size={28} className="text-gray-300" />
                  </div>
                  <p className="text-sm font-semibold text-gray-500">Sin registros de ración</p>
                  <span className="text-xs text-gray-400">No hay suministros recientes para el lote asignado.</span>
                </div>
              ) : (
                <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                  <table className="w-full text-left text-sm min-w-[460px]">
                    <thead>
                      <tr className="text-xs uppercase font-bold text-gray-400">
                        <th className="py-2.5 px-3 pb-3">Fecha</th>
                        <th className="py-2.5 px-3 pb-3">Dieta</th>
                        <th className="py-2.5 px-3 pb-3">Consumo / Animal</th>
                        <th className="py-2.5 px-3 pb-3">Bs / kg</th>
                        <th className="py-2.5 px-3 pb-3">Costo Día</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {alimentacion.map((r) => (
                        <tr key={r.id} className="hover:bg-gray-50/60 transition-colors">
                          <td className="py-3 px-3 text-xs font-semibold text-gray-600">{r.fecha}</td>
                          <td className="py-3 px-3 font-bold text-emerald-800 text-xs">{r.dieta}</td>
                          <td className="py-3 px-3 font-semibold text-gray-800 text-xs">{r.consumo_por_animal} kg</td>
                          <td className="py-3 px-3 text-xs text-gray-400">Bs {r.costo_por_kg?.toFixed(2)}</td>
                          <td className="py-3 px-3 font-bold text-gray-900 text-xs">Bs {r.costo_dia_estimado?.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* ══════════════════════════════════════════
          MODAL QR
      ══════════════════════════════════════════ */}
      {showQrModal && (
        <Modal title={`Código QR — Arete #${animal.arete}`} onClose={() => setShowQrModal(false)} size="sm">
          <div className="flex flex-col items-center p-3 gap-4 text-center">
            <div id="printable-animal-qr" className="bg-white p-6 rounded-3xl shadow-inner border-2 border-dashed border-emerald-300 flex flex-col items-center w-full max-w-xs gap-3">
              <span className="text-[10px] font-black tracking-widest text-emerald-700 uppercase">AgroControl · Bovinos</span>
              <div className="bg-white p-3 rounded-2xl shadow-sm">
                <QRCode value={qrUrl} size={180} level="H" />
              </div>
              <div>
                <p className="text-xl font-black text-gray-900 tracking-tight">Arete # {animal.arete}</p>
                <p className="text-xs text-gray-500 font-semibold">{animal.raza} · Lote {animal.lote?.nombre || 'General'}</p>
                <p className="text-[10px] text-gray-400 mt-0.5">Ingreso: {animal.fecha_entrada}</p>
              </div>
            </div>

            <p className="text-[10px] text-gray-400 font-mono break-all max-w-xs">{qrUrl}</p>

            <div className="flex gap-2 w-full">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Printer size={15} /> Imprimir QR
              </button>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="btn btn-outline"
              >
                Cerrar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
