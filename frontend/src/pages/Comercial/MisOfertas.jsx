import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cattleOffersService } from '../../services/api';
import {
  Plus, Trash2, Edit3, X, MapPin, Scale, Calendar,
  CheckCircle, AlertCircle, Phone, Beef, Camera
} from 'lucide-react';

const DEPARTAMENTOS = [
  'Santa Cruz', 'Beni', 'Cochabamba', 'La Paz',
  'Tarija', 'Chuquisaca', 'Oruro', 'Potosí', 'Pando'
];

export default function MisOfertas() {
  const { user } = useAuth();
  const location = useLocation();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    departamento: 'Santa Cruz',
    cantidad_cabezas: '',
    peso_promedio: '',
    edad_meses: '',
  });
  const [fotoFile, setFotoFile] = useState(null);

  useEffect(() => {
    fetchMyOffers();
    // Abrir modal si viene redirigido desde el Dashboard Comercial
    if (location.state?.openCreateModal) {
      handleOpenCreate();
    }
  }, [location.state]);

  const fetchMyOffers = async () => {
    try {
      setLoading(true);
      const res = await cattleOffersService.getMyOffers();
      setOffers(res.data || []);
    } catch (err) {
      console.error('Error obteniendo mis ofertas:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingOffer(null);
    setFormData({
      nombre: user?.first_name || user?.username || '',
      telefono: user?.username || '',
      departamento: 'Santa Cruz',
      cantidad_cabezas: '',
      peso_promedio: '',
      edad_meses: '',
    });
    setFotoFile(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (offer) => {
    setEditingOffer(offer);
    setFormData({
      nombre: offer.nombre || '',
      telefono: offer.telefono || '',
      departamento: offer.departamento || 'Santa Cruz',
      cantidad_cabezas: offer.cantidad_cabezas || '',
      peso_promedio: offer.peso_promedio || '',
      edad_meses: offer.edad_meses || '',
    });
    setFotoFile(null);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar esta oferta?')) return;
    try {
      await cattleOffersService.remove(id);
      setOffers(prev => prev.filter(o => o.id !== id));
      setFeedback({ type: 'success', text: 'Oferta eliminada con éxito.' });
    } catch (err) {
      setFeedback({ type: 'error', text: 'Error al eliminar la oferta.' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const data = new FormData();
      data.append('nombre', formData.nombre);
      data.append('telefono', formData.telefono);
      data.append('departamento', formData.departamento);
      data.append('cantidad_cabezas', formData.cantidad_cabezas);
      data.append('peso_promedio', formData.peso_promedio);
      if (formData.edad_meses) data.append('edad_meses', formData.edad_meses);
      if (fotoFile) data.append('foto', fotoFile);

      if (editingOffer) {
        await cattleOffersService.patch(editingOffer.id, data);
        setFeedback({ type: 'success', text: 'Oferta actualizada exitosamente.' });
      } else {
        await cattleOffersService.create(data);
        setFeedback({ type: 'success', text: '¡Oferta publicada exitosamente!' });
      }

      setModalOpen(false);
      fetchMyOffers();
    } catch (err) {
      setFeedback({ type: 'error', text: 'Error al procesar la oferta. Revisa los datos.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-slate-900 uppercase font-sans">
            Mis Publicaciones
          </span>
          <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 tracking-tight">
            Gestión de Mis Ofertas de Ganado
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Aquí puedes registrar nuevas tropas, actualizar cantidades o eliminar ofertas antiguas.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-[#fffefc] text-sm font-medium flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
        >
          <Plus size={18} />
          <span>Crear Nueva Oferta</span>
        </button>
      </div>

      {/* ── MENSAJE DE FEEDBACK ── */}
      {feedback && (
        <div className={`p-4 rounded-xl text-xs flex items-center justify-between ${
          feedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="text-xs font-bold">×</button>
        </div>
      )}

      {/* ── LISTADO / TABLA DE OFERTAS ── */}
      <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando tus ofertas...</div>
        ) : offers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Beef size={40} className="mx-auto text-slate-900/30" />
            <p className="text-sm text-slate-500">No tienes ofertas de ganado activas actualmente.</p>
            <button
              onClick={handleOpenCreate}
              className="px-4 py-2 text-xs font-medium bg-emerald-600 text-[#fffefc] rounded-lg"
            >
              Publicar ahora
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-900 uppercase tracking-wider">
                  <th className="py-3 px-4">Ganado / Foto</th>
                  <th className="py-3 px-4">Ubicación</th>
                  <th className="py-3 px-4">Cabezas</th>
                  <th className="py-3 px-4">Peso Promedio</th>
                  <th className="py-3 px-4">Edad</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efeeeb] text-sm text-slate-900">
                {offers.map((offer) => (
                  <tr key={offer.id} className="hover:bg-[#fcfaf7] transition-colors">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      {offer.foto ? (
                        <img
                          src={offer.foto}
                          alt="Foto"
                          className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-emerald-50 text-slate-900 flex items-center justify-center font-bold text-xs">
                          {offer.cantidad_cabezas}c
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{offer.nombre}</div>
                        <div className="text-xs text-slate-500">{offer.telefono}</div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">{offer.departamento}</td>
                    <td className="py-3.5 px-4 font-semibold">{offer.cantidad_cabezas}</td>
                    <td className="py-3.5 px-4">~{offer.peso_promedio} kg</td>
                    <td className="py-3.5 px-4">{offer.edad_meses ? `${offer.edad_meses} m` : 'N/D'}</td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        offer.estado === 'COMPRADO' ? 'bg-emerald-100 text-emerald-800' :
                        offer.estado === 'CONTACTADO' ? 'bg-blue-100 text-blue-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {offer.estado}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(offer)}
                        className="p-1.5 rounded-[8px] border border-slate-200 hover:bg-emerald-50 text-slate-900 transition-colors inline-flex"
                        title="Editar oferta"
                      >
                        <Edit3 size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(offer.id)}
                        className="p-1.5 rounded-[8px] border border-slate-200 hover:bg-red-50 text-red-600 transition-colors inline-flex"
                        title="Eliminar oferta"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── MODAL: CREAR / EDITAR OFERTA ── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white shadow-sm border border-slate-200 rounded-xl w-full max-w-lg p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-sans font-bold text-xl font-light text-slate-900">
                {editingOffer ? 'Editar Oferta de Ganado' : 'Publicar Ganado para Venta'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-500 hover:text-slate-900">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                    Nombre o Contacto *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-600 outline-none"
                    placeholder="Ej. Juan Pérez"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.telefono}
                    onChange={e => setFormData({ ...formData, telefono: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-600 outline-none"
                    placeholder="+591 70000000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                  Departamento / Ubicación *
                </label>
                <select
                  value={formData.departamento}
                  onChange={e => setFormData({ ...formData, departamento: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-600 outline-none bg-white"
                >
                  {DEPARTAMENTOS.map(dep => (
                    <option key={dep} value={dep}>{dep}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                    Cabezas *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.cantidad_cabezas}
                    onChange={e => setFormData({ ...formData, cantidad_cabezas: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-600 outline-none"
                    placeholder="120"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                    Peso Prom. (kg) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    required
                    value={formData.peso_promedio}
                    onChange={e => setFormData({ ...formData, peso_promedio: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-600 outline-none"
                    placeholder="340.5"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                    Edad (meses)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.edad_meses}
                    onChange={e => setFormData({ ...formData, edad_meses: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-emerald-600 outline-none"
                    placeholder="18"
                  />
                </div>
              </div>

              {/* Foto Opcional */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-900 mb-1">
                  Foto de la Tropa (Opcional)
                </label>
                <div className="border border-dashed border-slate-200 rounded-lg p-3 text-center cursor-pointer hover:bg-[#fcfaf7]">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={e => setFotoFile(e.target.files[0])}
                    className="text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:bg-emerald-50 file:text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-500 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-[#fffefc] rounded-lg text-xs font-medium disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : (editingOffer ? 'Guardar Cambios' : 'Publicar Oferta')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
