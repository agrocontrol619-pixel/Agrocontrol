import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { veterinaryService } from '../../services/api';
import {
  Stethoscope, AlertTriangle, CheckCircle2, Pill,
  RefreshCw, Eye, Calendar, ShieldAlert, PlusCircle
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import ActionButton, { ActionButtonGroup } from '../../components/ActionButton';
import Modal from '../../components/Modal';

export default function DashboardVeterinario() {
  const navigate = useNavigate();
  const [treatments, setTreatments] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extendTarget, setExtendTarget] = useState(null);
  const [extendSaving, setExtendSaving] = useState(false);
  const [extendError, setExtendError] = useState('');
  const [extendForm, setExtendForm] = useState({
    dias_tratamiento: '7',
    dias_cuarentena: '7',
    agregar_dosis: false,
    medicamento_nombre: '',
    dosis_aplicada: '',
    notas: '',
  });

  const openExtendModal = (t) => {
    setExtendError('');
    setExtendTarget(t);
    setExtendForm({
      dias_tratamiento: '7',
      dias_cuarentena: '7',
      agregar_dosis: false,
      medicamento_nombre: t.producto_nombre || '',
      dosis_aplicada: t.dosis || '',
      notas: '',
    });
  };

  const addDaysIso = (baseStr, days) => {
    const base = baseStr && baseStr > today ? new Date(`${baseStr}T00:00:00`) : new Date(`${today}T00:00:00`);
    base.setDate(base.getDate() + days);
    return base.toISOString().split('T')[0];
  };

  const handleExtendSubmit = async (e) => {
    e.preventDefault();
    if (!extendTarget) return;
    setExtendError('');
    setExtendSaving(true);
    try {
      const addTrDays = parseInt(extendForm.dias_tratamiento, 10) || 0;
      const addQDays = parseInt(extendForm.dias_cuarentena, 10) || 0;
      const newFinTratamiento = addTrDays > 0 ? addDaysIso(extendTarget.fecha_fin_tratamiento, addTrDays) : extendTarget.fecha_fin_tratamiento;
      const newFinCuarentena = addQDays > 0 ? addDaysIso(extendTarget.fecha_fin_cuarentena, addQDays) : extendTarget.fecha_fin_cuarentena;

      if (extendForm.agregar_dosis) {
        await veterinaryService.addDose(extendTarget.id, {
          producto: extendTarget.producto || undefined,
          medicamento_nombre: extendForm.medicamento_nombre,
          dosis_aplicada: extendForm.dosis_aplicada,
          fecha_aplicacion: today,
          fecha_fin_tratamiento: newFinTratamiento || undefined,
          fecha_fin_cuarentena: newFinCuarentena || undefined,
          en_cuarentena: addQDays > 0 ? true : extendTarget.en_cuarentena,
          notas: extendForm.notas || 'Extensión de tratamiento por seguimiento clínico',
          estado: 'EN_CURSO',
        });
      } else {
        await veterinaryService.updateTreatment(extendTarget.id, {
          estado: 'EN_CURSO',
          fecha_fin_tratamiento: newFinTratamiento || null,
          en_cuarentena: addQDays > 0 ? true : extendTarget.en_cuarentena,
          fecha_fin_cuarentena: newFinCuarentena || null,
        });
      }

      setExtendTarget(null);
      await fetchClinicalData();
    } catch (err) {
      setExtendError(err.response?.data?.error || 'No se pudo extender el tratamiento o confinamiento.');
    } finally {
      setExtendSaving(false);
    }
  };

  const fetchClinicalData = async () => {
    setLoading(true);
    try {
      const [trtRes, prodRes] = await Promise.all([
        veterinaryService.getTreatments(),
        veterinaryService.getProducts(),
      ]);
      setTreatments(Array.isArray(trtRes.data) ? trtRes.data : (trtRes.data?.results || []));
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data?.results || []));
    } catch (err) {
      console.error('Error cargando dashboard médico:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinicalData();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const weekAgoDate = new Date();
  weekAgoDate.setDate(weekAgoDate.getDate() - 7);
  const weekAgo = weekAgoDate.toISOString().split('T')[0];

  const activeOnlyTreatments = treatments.filter(
    (t) => !t.animal_estado || ['ACTIVO', 'ALIVE'].includes(t.animal_estado)
  );
  const activeTreatments = activeOnlyTreatments.filter((t) => (t.fecha_apta_faeno || '') > today);
  const uniqueAnimalsInTreatment = new Set(activeTreatments.map((t) => t.animal)).size;
  const completedThisWeek = activeOnlyTreatments.filter(
    (t) => (t.fecha_apta_faeno || '') <= today && (t.fecha_apta_faeno || '') >= weekAgo
  ).length;
  const lowStockProducts = products.filter(
    (p) => p.stock_critico || Number(p.porcentaje_stock) <= 25
  );

  // Animales que requieren atención hoy: retiros activos o próximos a concluir
  const attentionList = activeOnlyTreatments
    .filter((t) => (t.fecha_apta_faeno || '') >= today)
    .sort((a, b) => (a.fecha_apta_faeno || '').localeCompare(b.fecha_apta_faeno || ''));

  const kpiCards = [
    {
      label: 'Animales en Tratamiento',
      value: loading ? '…' : uniqueAnimalsInTreatment,
      sub: 'Con seguimiento clínico activo',
      icon: <Stethoscope size={22} />,
      iconClass: 'bg-red-50 text-red-600 border-red-100',
    },
    {
      label: 'Animales en Período de Retiro',
      value: loading ? '…' : activeTreatments.length,
      sub: 'No aptos para faena hoy',
      icon: <AlertTriangle size={22} />,
      iconClass: 'bg-amber-50 text-amber-600 border-amber-100',
    },
    {
      label: 'Completados esta Semana',
      value: loading ? '…' : completedThisWeek,
      sub: 'Altas sanitarias recientes',
      icon: <CheckCircle2 size={22} />,
      iconClass: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      label: 'Alertas de Stock Bajo',
      value: loading ? '…' : lowStockProducts.length,
      sub: 'Fármacos / vacunas críticas',
      icon: <Pill size={22} />,
      iconClass: 'bg-orange-50 text-orange-600 border-orange-100',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Panel Médico Veterinario"
        subtitle="Monitoreo clínico, períodos de retiro y control de inventario farmacológico"
        action={
          <button
            type="button"
            onClick={fetchClinicalData}
            disabled={loading}
            className="btn btn-outline"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Actualizar</span>
          </button>
        }
      />

      {/* 4 Tarjetas KPI de Salud */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div
              className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${card.iconClass}`}
            >
              {card.icon}
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
                {card.label}
              </span>
              <span className="block text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                {card.value}
              </span>
              <span className="block text-[11px] text-slate-400 truncate">{card.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabla: Animales que requieren atención hoy */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70">
          <div>
            <h2 className="text-base font-bold text-slate-900 m-0 flex items-center gap-2">
              <ShieldAlert size={18} className="text-amber-600" />
              Animales que requieren atención hoy
            </h2>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              Animales en período de retiro activo o próximos a finalizar tratamiento
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/veterinary')}
            className="btn btn-primary text-xs py-2 px-4"
          >
            Ir a Sanidad
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Cargando seguimiento clínico...</div>
        ) : attentionList.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 size={36} className="mx-auto text-emerald-500" />
            <p className="text-sm font-medium text-slate-700 m-0">
              No hay animales con tratamientos críticos pendientes hoy.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th>Arete</th>
                  <th>Diagnóstico</th>
                  <th>Fármaco / Vacuna</th>
                  <th>Dosis</th>
                  <th>Apto para Faena</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {attentionList.map((t) => {
                  const endsToday = t.fecha_apta_faeno === today;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="font-bold text-slate-900">#{t.animal_arete}</td>
                      <td className="text-slate-700">{t.diagnostico}</td>
                      <td className="text-slate-600">{t.producto_nombre}</td>
                      <td className="text-slate-600">{t.dosis}</td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <Calendar size={13} className="text-slate-400" />
                          {t.fecha_apta_faeno}
                        </span>
                      </td>
                      <td>
                        {endsToday ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Completa retiro hoy
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            En Retiro
                          </span>
                        )}
                      </td>
                      <td>
                        <ActionButtonGroup>
                          <ActionButton
                            variant="view"
                            tooltip="Ver historial"
                            to={`/animal/${t.animal_arete}`}
                            icon={<Eye size={16} />}
                          />
                          <button
                            type="button"
                            onClick={() => openExtendModal(t)}
                            title="Extender días de tratamiento o confinamiento"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold cursor-pointer transition-colors"
                          >
                            <PlusCircle size={13} /> Extender
                          </button>
                        </ActionButtonGroup>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Extender Tratamiento / Confinamiento */}
      <Modal
        isOpen={!!extendTarget}
        onClose={() => setExtendTarget(null)}
        title={extendTarget ? `Extender Seguimiento · Arete #${extendTarget.animal_arete}` : 'Extender Seguimiento'}
        size="md"
      >
        {extendTarget && (
          <form onSubmit={handleExtendSubmit} className="flex flex-col gap-3">
            <div className="px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <strong>Diagnóstico:</strong> {extendTarget.diagnostico} ·{' '}
              <strong>Producto:</strong> {extendTarget.producto_nombre}
            </div>

            {extendError && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {extendError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  + Días de Tratamiento
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={extendForm.dias_tratamiento}
                  onChange={(e) => setExtendForm((f) => ({ ...f, dias_tratamiento: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[10px] text-gray-400">0 = sin cambios</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  + Días de Confinamiento / Cuarentena
                </label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={extendForm.dias_cuarentena}
                  onChange={(e) => setExtendForm((f) => ({ ...f, dias_cuarentena: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[10px] text-gray-400">Aislamiento preventivo</span>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={extendForm.agregar_dosis}
                onChange={(e) => setExtendForm((f) => ({ ...f, agregar_dosis: e.target.checked }))}
                className="!w-4 !h-4 shrink-0 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Aplicar también una nueva dosis hoy (recalcula días de retiro)</span>
            </label>

            {extendForm.agregar_dosis && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                    Medicamento *
                  </label>
                  <input
                    type="text"
                    required
                    value={extendForm.medicamento_nombre}
                    onChange={(e) => setExtendForm((f) => ({ ...f, medicamento_nombre: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">
                    Dosis aplicada *
                  </label>
                  <input
                    type="text"
                    required
                    value={extendForm.dosis_aplicada}
                    onChange={(e) => setExtendForm((f) => ({ ...f, dosis_aplicada: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={extendForm.notas}
                    onChange={(e) => setExtendForm((f) => ({ ...f, notas: e.target.value }))}
                    placeholder="Observación clínica (ej. No presentó mejoría, se amplía tratamiento)..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setExtendTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={extendSaving}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-60 cursor-pointer"
              >
                {extendSaving ? 'Guardando...' : 'Guardar Extensión'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
