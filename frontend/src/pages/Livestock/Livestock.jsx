import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Beef, Eye, QrCode, Printer } from 'lucide-react';
import QRCode from 'react-qr-code';
import { animalsService, lotsService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/Modal';
import Badge from '../../components/Badge';
import PageHeader from '../../components/PageHeader';
import ActionButton, { ActionButtonGroup } from '../../components/ActionButton';
import AnimalForm from './AnimalForm';
import '../Lots/Lots.css';

const estadoColor = {
  ACTIVO: 'green',
  VENDIDO: 'blue',
  MUERTO: 'red',
};

export default function Livestock() {
  const { isVeterinario } = useAuth();
  const [animals, setAnimals] = useState([]);
  const [lots, setLots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterLote, setFilterLote] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [qrAnimal, setQrAnimal] = useState(null);

  const fetchAnimals = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterLote) params.lote = filterLote;
      if (filterEstado) params.estado = filterEstado;
      if (search) params.arete = search;
      const res = await animalsService.getAll(params);
      setAnimals(res.data);
    } catch (err) {
      console.error('Error al obtener ganado', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLots = async () => {
    try {
      const res = await lotsService.getAll();
      setLots(res.data);
    } catch (err) {
      console.error('Error al obtener lotes', err);
    }
  };

  useEffect(() => {
    fetchLots();
  }, []);

  useEffect(() => {
    fetchAnimals();
  }, [filterLote, filterEstado, search]);

  const handleSave = async (data) => {
    try {
      if (editingAnimal) {
        await animalsService.update(editingAnimal.id, data);
      } else {
        await animalsService.create(data);
      }
      setShowModal(false);
      setEditingAnimal(null);
      fetchAnimals();
    } catch (err) {
      console.error('Error al guardar animal', err);
      alert('Error al guardar. Asegúrate de que el número de arete no esté duplicado.');
    }
  };

  const handleEdit = (animal) => {
    setEditingAnimal(animal);
    setShowModal(true);
  };

  const handleDelete = async () => {
    try {
      await animalsService.remove(confirmDelete.id);
      setConfirmDelete(null);
      fetchAnimals();
    } catch (err) {
      alert('No se puede eliminar el animal. Puede tener registros históricos (pesajes, tratamientos) asociados.');
    }
  };

  return (
    <div className="livestock-page">
      <PageHeader
        title="Padrón de Ganado"
        subtitle="Registro individual, trazabilidad y control histórico de bovinos"
        action={
          !isVeterinario && (
            <button
              id="btn-nuevo-animal"
              className="btn btn-primary"
              onClick={() => { setEditingAnimal(null); setShowModal(true); }}
            >
              <Plus size={18} /> Registrar Animal
            </button>
          )
        }
      />

      {/* Filtros */}
      <div className="filter-bar glass-card">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Buscar por arete..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            id="animal-search"
          />
        </div>
        <select
          id="filter-lote"
          value={filterLote}
          onChange={(e) => setFilterLote(e.target.value)}
        >
          <option value="">Todos los lotes</option>
          {lots.map((l) => (
            <option key={l.id} value={l.id}>{l.nombre}</option>
          ))}
        </select>
        <select
          id="filter-estado-animal"
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
        >
          <option value="">Todos los estados</option>
          <option value="ACTIVO">Activo</option>
          <option value="VENDIDO">Vendido</option>
          <option value="MUERTO">Muerto</option>
        </select>
      </div>

      {/* Tabla */}
      <div className="table-card glass-card">
        {loading ? (
          <div className="table-loading">
            <div className="spinner-lg" />
            <p>Cargando padrón de ganado...</p>
          </div>
        ) : animals.length === 0 ? (
          <div className="table-empty">
            <Beef size={56} strokeWidth={1} />
            <h3>Sin animales registrados</h3>
            <p>Comienza registrando un bovino al sistema.</p>
          </div>
        ) : (
          <>
            {/* ── VISTA DE TABLA (ESCRITORIO / TABLET >= 768px) ── */}
            <div className="table-wrapper hidden md:block">
              <table>
                <thead>
                  <tr>
                    <th>Arete / ID</th>
                    <th>Raza / Cruce</th>
                    <th>Peso Entrada</th>
                    <th>Lote</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {animals.map((animal) => (
                    <tr key={animal.id}>
                      <td>
                        <Link
                          to={`/animal/${animal.arete}`}
                          className="inline-flex items-center gap-2.5 hover:text-emerald-700 transition-colors"
                          title="Ver historial completo"
                        >
                          {animal.foto_url ? (
                            <img
                              src={animal.foto_url}
                              alt={animal.arete}
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <span className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center text-sm shrink-0">
                              🐂
                            </span>
                          )}
                          <span className="code-chip font-bold">{animal.arete}</span>
                        </Link>
                      </td>
                      <td className="font-semibold text-gray-800">{animal.raza}</td>
                      <td>{animal.peso_entrada} kg</td>
                      <td>{animal.lote_detalle?.nombre || <span style={{color: 'gray', fontSize: '0.85rem'}}>Sin lote</span>}</td>
                      <td>
                        <Badge label={animal.estado} color={estadoColor[animal.estado] || 'gray'} />
                      </td>
                      <td>
                        <ActionButtonGroup>
                          <ActionButton
                            variant="view"
                            tooltip="Ver"
                            to={`/animal/${animal.arete}`}
                            icon={<Eye size={16} />}
                          />
                          <ActionButton
                            variant="qr"
                            tooltip="QR"
                            onClick={() => setQrAnimal(animal)}
                            icon={<QrCode size={16} />}
                          />
                          {!isVeterinario && (
                            <>
                              <ActionButton
                                variant="edit"
                                tooltip="Editar"
                                onClick={() => handleEdit(animal)}
                                icon={<Pencil size={15} />}
                              />
                              <ActionButton
                                variant="delete"
                                tooltip="Eliminar"
                                onClick={() => setConfirmDelete(animal)}
                                icon={<Trash2 size={15} />}
                              />
                            </>
                          )}
                        </ActionButtonGroup>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── VISTA DE TARJETAS NATIVAS MÓVILES (< 768px) ── */}
            <div className="mobile-card-feed md:hidden">
              {animals.map((animal) => (
                <div key={animal.id} className="mobile-data-card">
                  {/* Fila superior: Arete + Badge Estado */}
                  <div className="mobile-card-header">
                    <Link
                      to={`/animal/${animal.arete}`}
                      className="inline-flex items-center gap-2 font-black text-base text-emerald-950 hover:text-emerald-700"
                    >
                      <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm font-black">
                        🐂
                      </span>
                      <span>#{animal.arete}</span>
                    </Link>
                    <Badge label={animal.estado} color={estadoColor[animal.estado] || 'gray'} />
                  </div>

                  {/* Fila métricas: Raza, Peso y Lote */}
                  <div className="mobile-card-metrics">
                    <div className="mobile-metric-item">
                      <span className="mobile-metric-label">Raza / Cruce</span>
                      <span className="mobile-metric-val">{animal.raza || '--'}</span>
                    </div>
                    <div className="mobile-metric-item">
                      <span className="mobile-metric-label">Peso Entrada</span>
                      <span className="mobile-metric-val">{animal.peso_entrada} kg</span>
                    </div>
                    <div className="mobile-metric-item col-span-2">
                      <span className="mobile-metric-label">Lote Asignado</span>
                      <span className="mobile-metric-val text-emerald-800 font-bold">
                        {animal.lote_detalle?.nombre || 'Sin Lote'}
                      </span>
                    </div>
                  </div>

                  {/* Fila de Botones de Acción Táctiles (44px) */}
                  <div className="mobile-card-actions">
                    <Link
                      to={`/animal/${animal.arete}`}
                      className="btn-action view"
                      title="Ver Expediente"
                    >
                      <Eye size={18} />
                    </Link>
                    <button
                      className="btn-action qr"
                      onClick={() => setQrAnimal(animal)}
                      title="Código QR"
                    >
                      <QrCode size={18} />
                    </button>
                    <button
                      className="btn-action edit"
                      onClick={() => handleEdit(animal)}
                      title="Editar"
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      className="btn-action delete"
                      onClick={() => setConfirmDelete(animal)}
                      title="Eliminar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
        <div className="table-footer">
          {animals.length} animal(es) encontrado(s)
        </div>
      </div>

      {/* Botón Flotante (FAB) para Móvil */}
      <button
        type="button"
        onClick={() => { setEditingAnimal(null); setShowModal(true); }}
        className="mobile-fab md:hidden"
        title="Registrar Animal"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {/* Modal Crear/Editar */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingAnimal(null); }}
        title={editingAnimal ? 'Editar Registro de Animal' : 'Registrar Nuevo Animal'}
        size="lg"
      >
        <AnimalForm
          initialData={editingAnimal}
          onSave={handleSave}
          onCancel={() => { setShowModal(false); setEditingAnimal(null); }}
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
          <p>¿Estás seguro que deseas eliminar el animal con arete <strong>{confirmDelete?.arete}</strong>? Esta acción eliminará permanentemente su registro de la base de datos.</p>
          <div className="confirm-actions">
            <button className="btn btn-outline" onClick={() => setConfirmDelete(null)}>Cancelar</button>
            <button className="btn btn-danger" onClick={handleDelete}>Sí, eliminar</button>
          </div>
        </div>
      </Modal>

      {/* Modal Código QR */}
      {qrAnimal && (
        <Modal
          isOpen={!!qrAnimal}
          onClose={() => setQrAnimal(null)}
          title={`Código QR - Arete #${qrAnimal.arete}`}
          size="sm"
        >
          <div className="flex flex-col items-center justify-center p-3 text-center">
            <div id="printable-table-qr" className="bg-white p-5 rounded-2xl border-2 border-dashed border-emerald-300 shadow-sm flex flex-col items-center w-full max-w-xs">
              <span className="text-[11px] font-black tracking-widest text-emerald-800 uppercase mb-2">AgroControl Bovinos</span>
              <div style={{ background: 'white', padding: '12px', borderRadius: '12px' }}>
                <QRCode
                  value={`${window.location.origin}/animal/${qrAnimal.arete}`}
                  size={180}
                  level="H"
                />
              </div>
              <span className="text-xl font-black text-gray-900 mt-3 tracking-tight">Arete: #{qrAnimal.arete}</span>
              <span className="text-xs text-gray-600 font-semibold mt-0.5">Raza: {qrAnimal.raza}</span>
              <span className="text-[11px] text-gray-400">Lote: {qrAnimal.lote_detalle?.nombre || 'General'}</span>
            </div>

            <span className="text-[11px] text-gray-400 mt-3 break-all max-w-xs font-mono">
              {`${window.location.origin}/animal/${qrAnimal.arete}`}
            </span>

            <div className="flex items-center gap-2 mt-5 w-full">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Printer size={16} /> Imprimir QR
              </button>
              <button
                type="button"
                onClick={() => setQrAnimal(null)}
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
