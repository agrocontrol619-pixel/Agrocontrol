import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Beef, Eye, QrCode, Printer, Layers, CheckCircle2 } from 'lucide-react';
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
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const [bulkResult, setBulkResult] = useState(null);
  const [bulkForm, setBulkForm] = useState({
    lote_id: '',
    cantidad: '10',
    peso_promedio: '350',
    masa_total: '3500',
    raza: 'Nelore',
    sexo: 'MACHO',
    prefijo_arete: '',
  });

  const openBulkModal = () => {
    setBulkError('');
    setBulkResult(null);
    const defaultLot = filterLote || (lots[0]?.id ? String(lots[0].id) : '');
    setBulkForm({
      lote_id: defaultLot,
      cantidad: '10',
      peso_promedio: '350',
      masa_total: '3500',
      raza: 'Nelore',
      sexo: 'MACHO',
      prefijo_arete: '',
    });
    setShowBulkModal(true);
  };

  const handleBulkCantidadChange = (val) => {
    const qty = Number(val) || 0;
    const avg = Number(bulkForm.peso_promedio) || 0;
    setBulkForm((f) => ({
      ...f,
      cantidad: val,
      masa_total: qty > 0 && avg > 0 ? String(Math.round(qty * avg * 100) / 100) : '',
    }));
  };

  const handleBulkAvgWeightChange = (val) => {
    const avg = Number(val) || 0;
    const qty = Number(bulkForm.cantidad) || 0;
    setBulkForm((f) => ({
      ...f,
      peso_promedio: val,
      masa_total: qty > 0 && avg > 0 ? String(Math.round(qty * avg * 100) / 100) : '',
    }));
  };

  const handleBulkTotalWeightChange = (val) => {
    const total = Number(val) || 0;
    const qty = Number(bulkForm.cantidad) || 0;
    setBulkForm((f) => ({
      ...f,
      masa_total: val,
      peso_promedio: qty > 0 && total > 0 ? String(Math.round((total / qty) * 100) / 100) : f.peso_promedio,
    }));
  };

  const handleBulkSubmit = async (e) => {
    e.preventDefault();
    if (!bulkForm.lote_id) {
      setBulkError('Selecciona un lote de destino.');
      return;
    }
    setBulkError('');
    setBulkSaving(true);
    try {
      const res = await lotsService.bulkCreateAnimals(bulkForm.lote_id, {
        cantidad: Number(bulkForm.cantidad),
        peso_promedio: Number(bulkForm.peso_promedio),
        raza: bulkForm.raza,
        sexo: bulkForm.sexo,
        prefijo_arete: bulkForm.prefijo_arete.trim(),
      });
      setBulkResult(res.data);
      fetchAnimals();
    } catch (err) {
      setBulkError(err.response?.data?.error || 'No se pudo completar la carga masiva por lote.');
    } finally {
      setBulkSaving(false);
    }
  };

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
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={openBulkModal}
                className="btn btn-outline flex items-center gap-1.5"
              >
                <Layers size={17} /> Carga Masiva por Lote
              </button>
              <button
                id="btn-nuevo-animal"
                className="btn btn-primary"
                onClick={() => { setEditingAnimal(null); setShowModal(true); }}
              >
                <Plus size={18} /> Registrar Animal
              </button>
            </div>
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
          <option value="EN_RETIRO">En Retiro</option>
          <option value="ENFERMO">Enfermo</option>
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
            {/* ── TABLA DE GANADO ── */}
            <div className="table-wrapper">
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
                        <div className="flex flex-wrap items-center gap-1">
                          {animal.estado === 'MUERTO' || animal.estado === 'DEAD' ? (
                            <Badge label="MUERTO" color="red" />
                          ) : animal.estado === 'VENDIDO' || animal.estado === 'SOLD' ? (
                            <Badge label="VENDIDO" color="blue" />
                          ) : (
                            <>
                              <Badge label="ACTIVO" color="green" />
                              {animal.enfermo && (
                                <Badge label="ENFERMO" color="amber" />
                              )}
                              {animal.en_retiro && (
                                <span
                                  className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200"
                                  title={animal.fecha_apta_faeno ? `Retiro hasta ${animal.fecha_apta_faeno}` : 'En período de retiro'}
                                >
                                  EN RETIRO
                                </span>
                              )}
                            </>
                          )}
                        </div>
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

      {/* Modal Carga Masiva por Lote + QR Automáticos */}
      <Modal
        isOpen={showBulkModal}
        onClose={() => { setShowBulkModal(false); setBulkResult(null); }}
        title="Carga Masiva de Ganado por Lote"
        size="lg"
      >
        {!bulkResult ? (
          <form onSubmit={handleBulkSubmit} className="flex flex-col gap-3">
            <p className="text-xs text-gray-500">
              Registra 5, 10 o más cabezas en un lote, ingresa su peso/masa promedio y genera sus aretes y códigos QR automáticamente.
            </p>

            {bulkError && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {bulkError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Lote de destino *
                </label>
                <select
                  required
                  value={bulkForm.lote_id}
                  onChange={(e) => setBulkForm((f) => ({ ...f, lote_id: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Selecciona un lote...</option>
                  {lots.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.codigo} - {l.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Cantidad de cabezas *
                </label>
                <input
                  type="number"
                  min="1"
                  max="500"
                  required
                  value={bulkForm.cantidad}
                  onChange={(e) => handleBulkCantidadChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ej. 10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Peso promedio c/u (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  required
                  value={bulkForm.peso_promedio}
                  onChange={(e) => handleBulkAvgWeightChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ej. 350"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Masa total del lote (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={bulkForm.masa_total}
                  onChange={(e) => handleBulkTotalWeightChange(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold bg-emerald-50/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ej. 3500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Raza *
                </label>
                <select
                  value={bulkForm.raza}
                  onChange={(e) => setBulkForm((f) => ({ ...f, raza: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Nelore">Nelore</option>
                  <option value="Angus">Angus</option>
                  <option value="Brahman">Brahman</option>
                  <option value="Brangus">Brangus</option>
                  <option value="Hereford">Hereford</option>
                  <option value="Criollo">Criollo</option>
                  <option value="Mestizo">Mestizo / Cruza</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Sexo *
                </label>
                <select
                  value={bulkForm.sexo}
                  onChange={(e) => setBulkForm((f) => ({ ...f, sexo: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="MACHO">Macho</option>
                  <option value="HEMBRA">Hembra</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                  Prefijo de Arete (Opcional)
                </label>
                <input
                  type="text"
                  value={bulkForm.prefijo_arete}
                  onChange={(e) => setBulkForm((f) => ({ ...f, prefijo_arete: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ej. N- (N-001...)"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 mt-1">
              <button
                type="button"
                onClick={() => setShowBulkModal(false)}
                className="btn btn-outline"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={bulkSaving}
                className="btn btn-primary"
              >
                {bulkSaving ? 'Generando...' : `Registrar ${bulkForm.cantidad || 0} Cabezas + QR`}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-emerald-900">
              <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
              <div className="text-xs">
                <strong className="block text-sm">{bulkResult.message}</strong>
                <span>Se generaron {bulkResult.aretes?.length || 0} aretes secuenciales con su código QR individual.</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[340px] overflow-y-auto p-1">
              {(bulkResult.animales || []).map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl border border-dashed border-emerald-300 bg-white flex flex-col items-center text-center gap-1.5"
                >
                  <QRCode
                    value={`${window.location.origin}/verificar/${encodeURIComponent(a.arete)}`}
                    size={86}
                    level="M"
                  />
                  <span className="text-xs font-black text-gray-900">#{a.arete}</span>
                  <span className="text-[10px] text-gray-500 font-semibold">
                    {a.raza} · {a.peso_entrada} kg
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn btn-outline flex items-center gap-1.5"
              >
                <Printer size={15} /> Imprimir QRs
              </button>
              <button
                type="button"
                onClick={() => { setShowBulkModal(false); setBulkResult(null); }}
                className="btn btn-primary"
              >
                Listo
              </button>
            </div>
          </div>
        )}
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
                  value={`${window.location.origin}/verificar/${encodeURIComponent(qrAnimal.arete)}`}
                  size={180}
                  level="H"
                />
              </div>
              <span className="text-xl font-black text-gray-900 mt-3 tracking-tight">Arete: #{qrAnimal.arete}</span>
              <span className="text-xs text-gray-600 font-semibold mt-0.5">Raza: {qrAnimal.raza}</span>
              <span className="text-[11px] text-gray-400">Lote: {qrAnimal.lote_detalle?.nombre || 'General'}</span>
            </div>

            <span className="text-[11px] text-gray-400 mt-3 break-all max-w-xs font-mono">
              {`${window.location.origin}/verificar/${encodeURIComponent(qrAnimal.arete)}`}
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
