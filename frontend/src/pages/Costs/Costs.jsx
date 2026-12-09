import { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign } from 'lucide-react';
import { costsService, lotsService, animalsService } from '../../services/api';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import CostForm from './CostForm';
import '../Lots/Lots.css';

export default function Costs() {
  const [records, setRecords] = useState([]);
  const [categories, setCategories] = useState([]);
  const [lots, setLots] = useState([]);
  const [animals, setAnimals] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [filterLote, setFilterLote] = useState('');
  const [filterAnimal, setFilterAnimal] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterLote) params.lote = filterLote;
      if (filterAnimal) params.animal = filterAnimal;
      const res = await costsService.getRecords(params);
      setRecords(res.data);
    } catch (err) {
      console.error('Error al obtener registros de costos', err);
    } finally {
      setLoading(false);
    }
  };

  const loadFilterData = async () => {
    try {
      const [catsRes, lotsRes, animalsRes] = await Promise.all([
        costsService.getCategories(),
        lotsService.getAll(),
        animalsService.getAll()
      ]);
      setCategories(catsRes.data);
      setLots(lotsRes.data);
      setAnimals(animalsRes.data);
    } catch (err) {
      console.error('Error al cargar datos auxiliares para filtros', err);
    }
  };

  useEffect(() => {
    loadFilterData();
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [filterLote, filterAnimal]);

  const handleSave = async (data) => {
    try {
      await costsService.createRecord(data);
      setShowModal(false);
      fetchRecords();
    } catch (err) {
      console.error('Error al registrar costo', err);
      alert('Error al registrar el costo. Revisa los datos.');
    }
  };

  const handleDelete = async () => {
    try {
      await costsService.removeRecord(confirmDelete.id);
      setConfirmDelete(null);
      fetchRecords();
    } catch (err) {
      alert('Error al eliminar costo.');
    }
  };

  return (
    <div className="costs-page">
      <PageHeader
        title="Gestión de Costos"
        subtitle="Control y centralización de gastos operativos del establecimiento"
        action={
          <button
            id="btn-nuevo-costo"
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} /> Registrar Costo
          </button>
        }
      />

      {/* Filtros */}
      <div className="filter-bar glass-card">
        <select
          id="filter-lote-costs"
          value={filterLote}
          onChange={(e) => {
            setFilterLote(e.target.value);
            setFilterAnimal(''); // Limpiar el otro filtro para evitar conflictos
          }}
        >
          <option value="">Filtrar por lote</option>
          {lots.map((l) => (
            <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
          ))}
        </select>

        <select
          id="filter-animal-costs"
          value={filterAnimal}
          onChange={(e) => {
            setFilterAnimal(e.target.value);
            setFilterLote(''); // Limpiar el otro filtro para evitar conflictos
          }}
        >
          <option value="">Filtrar por animal</option>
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
            <p>Cargando costos...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="table-empty">
            <DollarSign size={56} strokeWidth={1} />
            <h3>Sin registros de costos</h3>
            <p>Registra gastos generales, de lote, o individuales para analizar la rentabilidad.</p>
          </div>
        ) : (
          <>
            {/* ── TABLA DE COSTOS ── */}
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Categoría</th>
                    <th>Concepto / Descripción</th>
                    <th>Asociado A</th>
                    <th>Monto</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id}>
                      <td>{r.fecha}</td>
                      <td className="font-semibold">{r.categoria_nombre}</td>
                      <td>{r.descripcion}</td>
                      <td>
                        {r.lote_codigo ? (
                          <span>Lote: <strong className="code-chip">{r.lote_codigo}</strong></span>
                        ) : r.animal_arete ? (
                          <span>Animal: <strong className="code-chip">{r.animal_arete}</strong></span>
                        ) : (
                          <span style={{ color: 'gray', fontStyle: 'italic' }}>Gasto General</span>
                        )}
                      </td>
                      <td className="font-semibold" style={{ color: 'var(--color-danger)' }}>
                        {parseFloat(r.monto).toFixed(2)} Bs
                      </td>
                      <td>
                        <button
                          className="btn-action delete"
                          onClick={() => setConfirmDelete(r)}
                          title="Eliminar"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <div className="table-footer">
          {records.length} transacciones registradas
        </div>
      </div>

      {/* Botón Flotante (FAB) para Móvil */}
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="mobile-fab md:hidden"
        title="Registrar Costo"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {/* Modal Registrar */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Registrar Costo Operativo"
      >
        <CostForm
          initialCategories={categories}
          initialLots={lots}
          initialAnimals={animals}
          onCategoryCreated={(newCat) => setCategories((prev) => [...prev, newCat])}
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
          <p>¿Estás seguro que deseas eliminar este registro de costo? Se recalculará la rentabilidad de las entidades asociadas.</p>
          <div className="confirm-actions">
            <button className="btn btn-outline" onClick={() => setConfirmDelete(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleDelete}>Sí, eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
