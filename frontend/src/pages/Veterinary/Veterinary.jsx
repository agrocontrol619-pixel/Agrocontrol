import { useState, useEffect } from 'react';
import { Plus, Trash2, Stethoscope, AlertTriangle } from 'lucide-react';
import { veterinaryService, animalsService } from '../../services/api';
import Modal from '../../components/Modal';
import Badge from '../../components/Badge';
import PageHeader from '../../components/PageHeader';
import TreatmentForm from './TreatmentForm';
import '../Lots/Lots.css';

export default function Veterinary() {
  const [treatments, setTreatments] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAnimal, setFilterAnimal] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchTreatments = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterAnimal) params.animal = filterAnimal;
      const res = await veterinaryService.getTreatments(params);
      setTreatments(res.data);
    } catch (err) {
      console.error('Error al obtener tratamientos', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnimals = async () => {
    try {
      const res = await animalsService.getAll();
      setAnimals(res.data);
    } catch (err) {
      console.error('Error al obtener animales', err);
    }
  };

  useEffect(() => {
    fetchAnimals();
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

  return (
    <div className="veterinary-page">
      <PageHeader
        title="Sanidad y Tratamientos"
        subtitle="Control clínico de novillos y verificación de días de retiro para faeno"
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

      {/* Filtros */}
      <div className="filter-bar glass-card">
        <select
          id="filter-animal-vet"
          value={filterAnimal}
          onChange={(e) => setFilterAnimal(e.target.value)}
        >
          <option value="">Filtrar por animal (Arete)</option>
          {animals.map((a) => (
            <option key={a.id} value={a.id}>{a.arete} - {a.raza}</option>
          ))}
        </select>
      </div>

      {/* Tabla */}
      <div className="table-card glass-card">
        {loading ? (
          <div className="table-loading">
            <div className="spinner-lg" />
            <p>Cargando registros sanitarios...</p>
          </div>
        ) : treatments.length === 0 ? (
          <div className="table-empty">
            <Stethoscope size={56} strokeWidth={1} />
            <h3>Sin tratamientos veterinarios</h3>
            <p>Registra la atención clínica o preventora de un animal para realizar seguimiento.</p>
          </div>
        ) : (
          <>
            {/* ── TABLA ESCRITORIO (>=768px) ── */}
            <div className="table-wrapper hidden md:block">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Animal</th>
                    <th>Diagnóstico</th>
                    <th>Producto</th>
                    <th>Dosis</th>
                    <th>Vía adm.</th>
                    <th>Apto Faeno</th>
                    <th>Alerta Faeno</th>
                    <th>Costo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {treatments.map((t) => {
                    const hoy = new Date().toISOString().split('T')[0];
                    const esApto = t.fecha_apta_faeno ? t.fecha_apta_faeno <= hoy : true;

                    return (
                      <tr key={t.id}>
                        <td>{t.fecha}</td>
                        <td><span className="code-chip">{t.animal_arete}</span></td>
                        <td className="font-semibold">{t.diagnostico}</td>
                        <td>{t.producto_nombre}</td>
                        <td>{t.dosis}</td>
                        <td>{t.via_administracion || '—'}</td>
                        <td>{t.fecha_apta_faeno || 'Inmediato'}</td>
                        <td>
                          {esApto ? (
                            <Badge label="Habilitado" color="green" />
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-danger)', fontWeight: 'bold', fontSize: '0.8rem' }}>
                              <AlertTriangle size={14} />
                              En Retiro
                            </div>
                          )}
                        </td>
                        <td className="font-semibold">{t.costo_treatment || t.costo_tratamiento} Bs</td>
                        <td>
                          <button
                            className="btn-action delete"
                            onClick={() => setConfirmDelete(t)}
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* ── VISTA DE TARJETAS MÓVILES (<768px) ── */}
            <div className="mobile-card-feed md:hidden">
              {treatments.map((t) => {
                const hoy = new Date().toISOString().split('T')[0];
                const esApto = t.fecha_apta_faeno ? t.fecha_apta_faeno <= hoy : true;

                return (
                  <div key={t.id} className="mobile-data-card">
                    <div className="mobile-card-header">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
                          🩺
                        </span>
                        <div>
                          <span className="font-black text-emerald-950 text-sm block">
                            Arete #{t.animal_arete}
                          </span>
                          <span className="text-[11px] text-gray-500">{t.fecha}</span>
                        </div>
                      </div>

                      {esApto ? (
                        <Badge label="Apto Faena" color="green" />
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold animate-pulse">
                          <AlertTriangle size={12} /> En Retiro
                        </span>
                      )}
                    </div>

                    <div className="mobile-card-metrics">
                      <div className="mobile-metric-item">
                        <span className="mobile-metric-label">Diagnóstico</span>
                        <span className="mobile-metric-val font-semibold">{t.diagnostico || '—'}</span>
                      </div>
                      <div className="mobile-metric-item">
                        <span className="mobile-metric-label">Producto</span>
                        <span className="mobile-metric-val font-semibold">{t.producto_nombre || '—'}</span>
                      </div>
                      <div className="mobile-metric-item">
                        <span className="mobile-metric-label">Dosis / Vía</span>
                        <span className="mobile-metric-val text-xs text-gray-700">{t.dosis || '—'} ({t.via_administracion || 'IM'})</span>
                      </div>
                      <div className="mobile-metric-item">
                        <span className="mobile-metric-label">Costo Tratamiento</span>
                        <span className="mobile-metric-val text-emerald-900 font-extrabold">{t.costo_treatment || t.costo_tratamiento || 0} Bs</span>
                      </div>
                    </div>

                    <div className="mobile-card-actions">
                      <button
                        className="btn-action delete"
                        onClick={() => setConfirmDelete(t)}
                        title="Eliminar registro"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
        <div className="table-footer">
          {treatments.length} tratamientos administrados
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
