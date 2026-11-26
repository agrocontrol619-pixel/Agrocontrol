import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Layers, Eye } from 'lucide-react';
import { useLots } from '../../context/LotsContext';
import Modal from '../../components/Modal';
import Badge from '../../components/Badge';
import PageHeader from '../../components/PageHeader';
import LotForm from './LotForm';
import './Lots.css';

const estadoColor = {
  PLANIFICADO: 'blue',
  ACTIVO: 'green',
  FINALIZADO: 'amber',
  CERRADO: 'gray',
};

export default function Lots() {
  const { lots, loading, fetchLots, createLot, updateLot, removeLot } = useLots();
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLot, setEditingLot] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  useEffect(() => {
    const params = {};
    if (filterEstado) params.estado = filterEstado;
    fetchLots(params);
  }, [filterEstado, fetchLots]);

  const handleSave = async (data) => {
    try {
      if (editingLot) {
        await updateLot(editingLot.id, data);
      } else {
        await createLot(data);
      }
      setShowModal(false);
      setEditingLot(null);
    } catch (err) {
      console.error('Error al guardar lote', err);
      alert('Error al guardar. Verifica los datos e intenta de nuevo.');
    }
  };

  const handleEdit = (lot) => {
    setEditingLot(lot);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await removeLot(confirmDelete.id);
      setConfirmDelete(null);
    } catch (err) {
      alert('No se puede eliminar el lote. Puede tener animales o registros asociados.');
    }
  };

  const filtered = lots.filter((l) =>
    l.nombre.toLowerCase().includes(search.toLowerCase()) ||
    l.codigo.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="lots-page">
      <PageHeader
        title="Gestión de Lotes"
        subtitle="Administra los corrales y ciclos de engorde"
        action={
          <button
            id="btn-nuevo-lote"
            className="btn btn-primary"
            onClick={() => { setEditingLot(null); setShowModal(true); }}
          >
            <Plus size={18} /> Nuevo Lote
          </button>
        }
      />

      {/* Filtros */}
      <div className="filter-bar glass-card">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por nombre o código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="lot-search"
          />
        </div>
        <select
          id="filter-estado"
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
        >
          <option value="">Todos los estados</option>
          <option value="PLANIFICADO">Planificado</option>
          <option value="ACTIVO">Activo</option>
          <option value="FINALIZADO">Finalizado</option>
          <option value="CERRADO">Cerrado</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="table-card glass-card">
        {loading ? (
          <div className="table-loading">
            <div className="spinner-lg" />
            <p>Cargando lotes...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="table-empty">
            <Layers size={56} strokeWidth={1} />
            <h3>Sin lotes registrados</h3>
            <p>Crea tu primer lote de engorde para comenzar.</p>
          </div>
        ) : (
          <>
            {/* ── TABLA ESCRITORIO (>=768px) ── */}
            <div className="table-wrapper hidden md:block">
              <table>
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nombre</th>
                    <th>Corral</th>
                    <th>Fecha inicio</th>
                    <th>Animales</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((lot) => (
                    <tr key={lot.id}>
                      <td><span className="code-chip">{lot.codigo}</span></td>
                      <td className="font-semibold">
                        <Link
                          to={`/lots/${lot.id}`}
                          style={{ color: 'var(--color-primary, #15803d)', textDecoration: 'none', fontWeight: 'bold' }}
                          title="Ver detalle del lote"
                        >
                          {lot.nombre}
                        </Link>
                      </td>
                      <td>{lot.corral || '—'}</td>
                      <td>{lot.fecha_inicio || '—'}</td>
                      <td>
                        <span className="animal-count">{lot.cantidad_animales ?? 0}</span>
                      </td>
                      <td>
                        <Badge label={lot.estado} color={estadoColor[lot.estado] || 'gray'} />
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link
                            to={`/lots/${lot.id}`}
                            className="btn-action view"
                            title="Ver Detalle del Lote"
                          >
                            <Eye size={16} />
                          </Link>
                          <button
                            className="btn-action edit"
                            onClick={() => handleEdit(lot)}
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                          {lot.estado !== 'CERRADO' && (
                            <button
                              className="btn-action delete"
                              onClick={() => setConfirmDelete(lot)}
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── VISTA DE TARJETAS MÓVILES (<768px) ── */}
            <div className="mobile-card-feed md:hidden">
              {filtered.map((lot) => (
                <div key={lot.id} className="mobile-data-card">
                  <div className="mobile-card-header">
                    <div className="flex items-center gap-2">
                      <span className="code-chip">{lot.codigo}</span>
                      <Link
                        to={`/lots/${lot.id}`}
                        className="font-black text-base text-gray-900 hover:text-emerald-700 leading-tight"
                      >
                        {lot.nombre}
                      </Link>
                    </div>
                    <Badge label={lot.estado} color={estadoColor[lot.estado] || 'gray'} />
                  </div>

                  <div className="mobile-card-metrics">
                    <div className="mobile-metric-item">
                      <span className="mobile-metric-label">Corral</span>
                      <span className="mobile-metric-val">{lot.corral || 'Sin corral'}</span>
                    </div>
                    <div className="mobile-metric-item">
                      <span className="mobile-metric-label">Animales</span>
                      <span className="mobile-metric-val text-emerald-800 font-extrabold flex items-center gap-1">
                        🐂 {lot.cantidad_animales ?? 0}
                      </span>
                    </div>
                    <div className="mobile-metric-item col-span-2">
                      <span className="mobile-metric-label">Fecha de Inicio</span>
                      <span className="mobile-metric-val text-xs text-gray-600">
                        {lot.fecha_inicio || 'No registrada'}
                      </span>
                    </div>
                  </div>

                  <div className="mobile-card-actions">
                    <Link
                      to={`/lots/${lot.id}`}
                      className="btn-action view"
                      title="Ver Detalle"
                    >
                      <Eye size={18} />
                    </Link>
                    <button
                      className="btn-action edit"
                      onClick={() => handleEdit(lot)}
                      title="Editar Lote"
                    >
                      <Pencil size={18} />
                    </button>
                    {lot.estado !== 'CERRADO' && (
                      <button
                        className="btn-action delete"
                        onClick={() => setConfirmDelete(lot)}
                        title="Eliminar Lote"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        <div className="table-footer">
          {filtered.length} lote(s) encontrado(s)
        </div>
      </div>

      {/* Botón Flotante (FAB) para Móvil */}
      <button
        type="button"
        onClick={() => { setEditingLot(null); setShowModal(true); }}
        className="mobile-fab md:hidden"
        title="Nuevo Lote"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {/* Modal Crear/Editar */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingLot(null); }}
        title={editingLot ? 'Editar Lote' : 'Nuevo Lote'}
      >
        <LotForm
          initialData={editingLot}
          onSave={handleSave}
          onCancel={() => { setShowModal(false); setEditingLot(null); }}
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
          <p>¿Estás seguro que deseas eliminar el lote <strong>{confirmDelete?.nombre}</strong>? Esta acción no se puede deshacer.</p>
          <div className="confirm-actions">
            <button className="btn btn-outline" onClick={() => setConfirmDelete(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleDelete}>Sí, eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
