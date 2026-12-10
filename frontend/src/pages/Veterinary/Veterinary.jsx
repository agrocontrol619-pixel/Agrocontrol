import { useState, useEffect, useMemo } from 'react';
import {
  Plus, Trash2, Stethoscope, AlertTriangle, ShieldAlert, ShieldCheck, Activity, Search, CheckCircle2, Syringe
} from 'lucide-react';
import { veterinaryService, animalsService, lotsService } from '../../services/api';
import Modal from '../../components/Modal';
import Badge from '../../components/Badge';
import PageHeader from '../../components/PageHeader';
import TreatmentForm from './TreatmentForm';
import '../Lots/Lots.css';

export default function Veterinary() {
  const [treatments, setTreatments] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [lots, setLots] = useState([]);
  const [quarantineSummary, setQuarantineSummary] = useState({
    active_quarantines: 0,
    active_withdrawals: 0,
    outbreaks: [],
  });
  const [loading, setLoading] = useState(true);
  const [filterLot, setFilterLot] = useState('');
  const [searchArete, setSearchArete] = useState('');
  const [filterAnimal, setFilterAnimal] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL' | 'WITHDRAWAL' | 'QUARANTINE'
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [isolatingDiag, setIsolatingDiag] = useState(null);
  const [doseTarget, setDoseTarget] = useState(null);
  const [doseSaving, setDoseSaving] = useState(false);
  const [doseError, setDoseError] = useState('');
  const [doseForm, setDoseForm] = useState({
    medicamento_nombre: '',
    dosis_aplicada: '',
    fecha_aplicacion: new Date().toISOString().split('T')[0],
    fecha_inicio: '',
    fecha_fin_tratamiento: '',
    notas: '',
    marcar_finalizado: false,
  });

  const openDoseModal = (t) => {
    setDoseError('');
    setDoseTarget(t);
    setDoseForm({
      medicamento_nombre: t.producto_nombre || '',
      dosis_aplicada: t.dosis || '',
      fecha_aplicacion: new Date().toISOString().split('T')[0],
      fecha_inicio: t.fecha_inicio || t.fecha || '',
      fecha_fin_tratamiento: t.fecha_fin_tratamiento || '',
      notas: '',
      marcar_finalizado: t.estado === 'FINALIZADO' || t.tratamiento_estado === 'FINALIZADO',
    });
  };

  const handleSaveDose = async (e) => {
    e.preventDefault();
    if (!doseTarget) return;
    setDoseError('');
    setDoseSaving(true);
    try {
      await veterinaryService.addDose(doseTarget.id, {
        producto: doseTarget.producto || undefined,
        medicamento_nombre: doseForm.medicamento_nombre,
        dosis_aplicada: doseForm.dosis_aplicada,
        fecha_aplicacion: doseForm.fecha_aplicacion,
        fecha_inicio: doseForm.fecha_inicio || undefined,
        fecha_fin_tratamiento: doseForm.fecha_fin_tratamiento || undefined,
        notas: doseForm.notas,
        estado: doseForm.marcar_finalizado ? 'FINALIZADO' : 'EN_CURSO',
      });
      setDoseTarget(null);
      await fetchTreatments();
    } catch (err) {
      setDoseError(err.response?.data?.error || 'No se pudo registrar la nueva dosis.');
    } finally {
      setDoseSaving(false);
    }
  };

  const fetchTreatments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterAnimal) params.animal = filterAnimal;
      const [trRes, sumRes] = await Promise.all([
        veterinaryService.getTreatments(params),
        veterinaryService.getQuarantineSummary(),
      ]);
      setTreatments(trRes.data || []);
      if (sumRes.data) setQuarantineSummary(sumRes.data);
    } catch (err) {
      console.error('Error al obtener tratamientos', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnimalsAndLots = async () => {
    try {
      const [animalsRes, lotsRes] = await Promise.all([
        animalsService.getAll(),
        lotsService.getAll(),
      ]);
      setAnimals(animalsRes.data || []);
      setLots(lotsRes.data || []);
    } catch (err) {
      console.error('Error al obtener animales y lotes', err);
    }
  };

  useEffect(() => {
    fetchAnimalsAndLots();
  }, []);

  useEffect(() => {
    fetchTreatments();
  }, [filterAnimal]);

  const handleSave = async (data) => {
    try {
      await veterinaryService.createTreatment(data);
      setShowModal(false);
      fetchTreatments();
    } catch (err) {
      console.error('Error al guardar tratamiento', err);
      alert('Error al registrar tratamiento. Verifica los campos e intenta de nuevo.');
    }
  };

  const handleDelete = async () => {
    try {
      await veterinaryService.removeTreatment(confirmDelete.id);
      setConfirmDelete(null);
      fetchTreatments();
    } catch (err) {
      alert('Error al eliminar registro sanitario.');
    }
  };

  const handleToggleQuarantine = async (treatment) => {
    const isActive = Boolean(treatment.cuarentena_activa);
    let fin = null;
    if (!isActive) {
      const d = new Date();
      d.setDate(d.getDate() + 14);
      fin = d.toISOString().split('T')[0];
    }
    try {
      await veterinaryService.updateTreatment(treatment.id, {
        en_cuarentena: !isActive,
        fecha_fin_cuarentena: fin,
      });
      fetchTreatments();
    } catch (err) {
      console.error('Error al cambiar estado de cuarentena', err);
      alert('No se pudo actualizar la cuarentena.');
    }
  };

  const handleQuarantineOutbreak = async (diagnostico) => {
    setIsolatingDiag(diagnostico);
    try {
      await veterinaryService.quarantineOutbreak({
        diagnostico,
        dias_cuarentena: 14,
      });
      await fetchTreatments();
    } catch (err) {
      console.error('Error al aplicar cuarentena grupal', err);
      alert('No se pudo aplicar cuarentena al brote.');
    } finally {
      setIsolatingDiag(null);
    }
  };

  const hoy = new Date().toISOString().split('T')[0];

  const filteredAnimalsDropdown = useMemo(() => {
    return animals.filter((a) => {
      const lotId = a.lote?.id || a.lote;
      if (filterLot && String(lotId) !== String(filterLot)) return false;
      if (searchArete.trim()) {
        const q = searchArete.trim().toLowerCase();
        if (!String(a.arete || '').toLowerCase().includes(q) && !String(a.raza || '').toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [animals, filterLot, searchArete]);

  const filteredTreatments = useMemo(() => {
    return treatments.filter((t) => {
      if (filterLot && String(t.lote_id) !== String(filterLot)) return false;
      if (searchArete.trim()) {
        const q = searchArete.trim().toLowerCase();
        if (!String(t.animal_arete || '').toLowerCase().includes(q)) return false;
      }
      const esApto = t.fecha_apta_faeno ? t.fecha_apta_faeno <= hoy : true;
      if (statusFilter === 'WITHDRAWAL') return !esApto;
      if (statusFilter === 'QUARANTINE') return Boolean(t.cuarentena_activa);
      return true;
    });
  }, [treatments, statusFilter, filterLot, searchArete, hoy]);

  return (
    <div className="veterinary-page" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <PageHeader
        title="Sanidad y Tratamientos"
        subtitle="Control clínico, días de retiro para faeno y aislamiento preventivo por cuarentena"
        action={
          <button
            id="btn-nuevo-tratamiento"
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} /> Registrar Tratamiento
          </button>
        }
      />

      {/* 3 KPIs Compactos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              En Retiro (Faeno)
            </span>
            <span className="text-xl font-black text-slate-900">
              {quarantineSummary.active_withdrawals} <span className="text-xs font-semibold text-slate-500">cabezas</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle size={18} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              En Cuarentena Activa
            </span>
            <span className="text-xl font-black text-orange-700">
              {quarantineSummary.active_quarantines} <span className="text-xs font-semibold text-slate-500">cabezas</span>
            </span>
          </div>
          <div className="w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center">
            <ShieldAlert size={18} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-3.5 flex items-center justify-between shadow-xs">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Alertas de Brote (≥2 casos)
            </span>
            <span className="text-xl font-black text-slate-900">
              {quarantineSummary.outbreaks?.length || 0} <span className="text-xs font-semibold text-slate-500">diagnósticos</span>
            </span>
          </div>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${(quarantineSummary.outbreaks?.length || 0) > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
            <Activity size={18} />
          </div>
        </div>
      </div>

      {/* Alerta Discreta de Posibles Brotes (solo si existen síntomas repetidos en 2+ animales) */}
      {quarantineSummary.outbreaks?.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3.5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-orange-800">
            <ShieldAlert size={15} />
            <span>Posible brote sanitario detectado (síntomas repetidos en múltiples animales)</span>
          </div>
          <div className="flex flex-col gap-2">
            {quarantineSummary.outbreaks.map((ob) => {
              const todosAislados = ob.en_cuarentena >= ob.animales_afectados;
              return (
                <div
                  key={ob.diagnostico}
                  className="bg-white border border-orange-200/80 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <strong className="text-slate-900">{ob.diagnostico}</strong>{' '}
                    <span className="text-slate-600">
                      — {ob.animales_afectados} animales afectados
                      {ob.lotes?.length ? ` (${ob.lotes.join(', ')})` : ''}
                    </span>
                  </div>

                  {todosAislados ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                      <ShieldCheck size={13} /> Todos en cuarentena ({ob.en_cuarentena}/{ob.animales_afectados})
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isolatingDiag === ob.diagnostico}
                      onClick={() => handleQuarantineOutbreak(ob.diagnostico)}
                      className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-[11px] cursor-pointer transition-colors"
                    >
                      {isolatingDiag === ob.diagnostico
                        ? 'Aislando...'
                        : `Poner los ${ob.animales_afectados} en Cuarentena (14 días)`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filtros: Lote + Buscar Arete + Selector Animal + Estado */}
      <div className="filter-bar glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div className="flex items-center gap-2 flex-wrap flex-1">
          <select
            id="filter-lot-vet"
            value={filterLot}
            onChange={(e) => {
              setFilterLot(e.target.value);
              setFilterAnimal('');
            }}
          >
            <option value="">Todos los Lotes</option>
            {lots.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
            ))}
          </select>

          <div className="relative" style={{ minWidth: '170px' }}>
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar arete..."
              value={searchArete}
              onChange={(e) => setSearchArete(e.target.value)}
              style={{ paddingLeft: '30px' }}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white w-full"
            />
          </div>

          <select
            id="filter-animal-vet"
            value={filterAnimal}
            onChange={(e) => setFilterAnimal(e.target.value)}
          >
            <option value="">Todos los animales ({filteredAnimalsDropdown.length})</option>
            {filteredAnimalsDropdown.map((a) => (
              <option key={a.id} value={a.id}>{a.arete} - {a.raza}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              statusFilter === 'ALL' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('WITHDRAWAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              statusFilter === 'WITHDRAWAL' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            En Retiro
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('QUARANTINE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              statusFilter === 'QUARANTINE' ? 'bg-orange-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            En Cuarentena
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="table-card glass-card">
        {loading ? (
          <div className="table-loading">
            <div className="spinner-lg" />
            <p>Cargando registros sanitarios...</p>
          </div>
        ) : filteredTreatments.length === 0 ? (
          <div className="table-empty">
            <Stethoscope size={56} strokeWidth={1} />
            <h3>Sin tratamientos veterinarios</h3>
            <p>No hay registros sanitarios para el filtro seleccionado.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Animal</th>
                  <th>Diagnóstico</th>
                  <th>Producto</th>
                  <th>Dosis</th>
                  <th>Apto Faeno</th>
                  <th>Estado Sanitario</th>
                  <th>Costo</th>
                  <th>Seguimiento</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredTreatments.map((t) => {
                  const esApto = t.fecha_apta_faeno ? t.fecha_apta_faeno <= hoy : true;
                  const enCuarentena = Boolean(t.cuarentena_activa);

                  return (
                    <tr key={t.id}>
                      <td>{t.fecha}</td>
                      <td><span className="code-chip">{t.animal_arete}</span></td>
                      <td className="font-semibold">
                        {t.diagnostico}
                        {t.tratamiento_estado === 'EN_CURSO' && (
                          <span className="block text-[11px] font-semibold text-blue-700 mt-0.5">
                            Tratamiento en curso (hasta {t.fecha_fin_tratamiento})
                          </span>
                        )}
                        {t.tratamiento_estado === 'FINALIZADO' && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 mt-0.5">
                            <CheckCircle2 size={11} /> Tratamiento Finalizado ({t.fecha_fin_tratamiento})
                          </span>
                        )}
                        {enCuarentena && (
                          <span className="block text-[11px] font-bold text-orange-700 mt-0.5">
                            Aislamiento hasta {t.fecha_fin_cuarentena || 'indefinido'}
                          </span>
                        )}
                      </td>
                      <td>{t.producto_nombre}</td>
                      <td>{t.dosis}</td>
                      <td>{t.fecha_apta_faeno || 'Inmediato'}</td>
                      <td>
                        <div className="flex flex-col gap-1 items-start">
                          {esApto ? (
                            <Badge label="Habilitado" color="green" />
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                              <AlertTriangle size={13} /> En Retiro
                            </span>
                          )}
                          {enCuarentena && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[11px] font-bold">
                              <ShieldAlert size={11} /> En Cuarentena
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="font-semibold">{t.costo_treatment || t.costo_tratamiento} Bs</td>
                      <td>
                        <div className="flex flex-col items-start gap-1">
                          <span className="text-[11px] font-semibold text-gray-500">
                            {(t.dosis_aplicadas?.length || 1)} {(t.dosis_aplicadas?.length || 1) === 1 ? 'dosis' : 'dosis'}
                          </span>
                          <button
                            type="button"
                            onClick={() => openDoseModal(t)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                            title="Agregar nueva dosis o aplicación a este tratamiento"
                          >
                            <Plus size={12} /> Nueva Dosis
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            className="btn-action edit"
                            onClick={() => handleToggleQuarantine(t)}
                            title={enCuarentena ? 'Levantar cuarentena' : 'Poner en cuarentena (14 días)'}
                          >
                            {enCuarentena ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
                          </button>
                          <button
                            type="button"
                            className="btn-action delete"
                            onClick={() => setConfirmDelete(t)}
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="table-footer">
          {filteredTreatments.length} tratamientos mostrados
        </div>
      </div>

      {/* Botón Flotante (FAB) para Móvil */}
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="mobile-fab md:hidden"
        title="Registrar Tratamiento"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {/* Modal Registrar */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Tratamiento Veterinario"
        size="lg"
      >
        <TreatmentForm
          onSave={handleSave}
          onCancel={() => setShowModal(false)}
        />
      </Modal>

      {/* Modal Nueva Dosis / Seguimiento */}
      <Modal
        isOpen={!!doseTarget}
        onClose={() => setDoseTarget(null)}
        title={doseTarget ? `Nueva Dosis · Arete ${doseTarget.animal_arete}` : 'Nueva Dosis'}
        size="md"
      >
        {doseTarget && (
          <form onSubmit={handleSaveDose} className="flex flex-col gap-3">
            <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100 text-xs text-emerald-900">
              <strong>Tratamiento:</strong> {doseTarget.diagnostico} · <strong>Retiro actual:</strong> {doseTarget.fecha_apta_faeno || 'Inmediato'}
            </div>

            {doseError && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {doseError}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                Medicamento *
              </label>
              <input
                type="text"
                required
                value={doseForm.medicamento_nombre}
                onChange={(e) => setDoseForm((f) => ({ ...f, medicamento_nombre: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Ej. Ivermectina 3.15%"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Dosis aplicada *
                </label>
                <input
                  type="text"
                  required
                  value={doseForm.dosis_aplicada}
                  onChange={(e) => setDoseForm((f) => ({ ...f, dosis_aplicada: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ej. 1 ml / 50 kg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Fecha de aplicación *
                </label>
                <input
                  type="date"
                  required
                  value={doseForm.fecha_aplicacion}
                  onChange={(e) => setDoseForm((f) => ({ ...f, fecha_aplicacion: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Inicio del tratamiento
                </label>
                <input
                  type="date"
                  value={doseForm.fecha_inicio}
                  onChange={(e) => setDoseForm((f) => ({ ...f, fecha_inicio: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Fin del tratamiento (Auto-cumple)
                </label>
                <input
                  type="date"
                  value={doseForm.fecha_fin_tratamiento}
                  onChange={(e) => setDoseForm((f) => ({ ...f, fecha_fin_tratamiento: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                Notas clínicas (opcional)
              </label>
              <input
                type="text"
                value={doseForm.notas}
                onChange={(e) => setDoseForm((f) => ({ ...f, notas: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Observaciones de esta aplicación..."
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={doseForm.marcar_finalizado}
                onChange={(e) => setDoseForm((f) => ({ ...f, marcar_finalizado: e.target.checked }))}
                className="!w-4 !h-4 shrink-0 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>Marcar tratamiento como Finalizado (o se cumplirá automáticamente al llegar a la fecha fin)</span>
            </label>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setDoseTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={doseSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-60 cursor-pointer"
              >
                <Syringe size={14} />
                {doseSaving ? 'Guardando...' : 'Guardar Nueva Dosis'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Confirmar Eliminación */}
      <Modal
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Confirmar Eliminación"
        size="sm"
      >
        <div className="confirm-delete">
          <p>¿Estás seguro que deseas eliminar este registro médico? El animal perderá esta bitácora clínica.</p>
          <div className="confirm-actions">
            <button className="btn btn-outline" onClick={() => setConfirmDelete(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleDelete}>Sí, eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
