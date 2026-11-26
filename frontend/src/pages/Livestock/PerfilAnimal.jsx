import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Heart, Beef, Scale, Stethoscope, DollarSign,
  FileText, TrendingUp, Calendar, AlertTriangle, ShieldCheck,
  CheckCircle, ChevronRight, X, Clock, Layers
} from 'lucide-react';
import { animalsService, weighingsService, veterinaryService, costsService } from '../../services/api';
import Modal from '../../components/Modal';

export default function PerfilAnimal() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);

  // Estados para los modales de detalle
  const [activeModal, setActiveModal] = useState(null); // 'generales' | 'pesajes' | 'sanidad' | 'costos' | 'venta'
  const [weighings, setWeighings] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [costs, setCosts] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    loadAnimal();
    // Cargar estado de favoritos desde localStorage
    const favs = JSON.parse(localStorage.getItem('favorite_animals') || '[]');
    setIsFavorite(favs.includes(String(id)));
  }, [id]);

  const loadAnimal = async () => {
    setLoading(true);
    setError(null);
    try {
      let res;
      // Si el id es numérico, buscar por ID directo
      if (!isNaN(id)) {
        res = await animalsService.getById(id);
        setAnimal(res.data);
      } else {
        // Buscar por arete
        const searchRes = await animalsService.getAll({ arete: id });
        const list = Array.isArray(searchRes.data) ? searchRes.data : (searchRes.data?.results || []);
        if (list.length > 0) {
          setAnimal(list[0]);
        } else {
          setError('Animal no encontrado con el arete especificado.');
        }
      }
    } catch (err) {
      console.error('Error al cargar perfil del animal:', err);
      setError('No se pudo cargar la información del animal.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = () => {
    const favs = JSON.parse(localStorage.getItem('favorite_animals') || '[]');
    let updated;
    if (isFavorite) {
      updated = favs.filter(favId => favId !== String(id));
      setIsFavorite(false);
    } else {
      updated = [...favs, String(id)];
      setIsFavorite(true);
    }
    localStorage.setItem('favorite_animals', JSON.stringify(updated));
  };

  const openSectionModal = async (section) => {
    setActiveModal(section);
    if (!animal) return;

    setLoadingDetails(true);
    try {
      if (section === 'pesajes') {
        const res = await weighingsService.getAll({ animal: animal.id });
        setWeighings(Array.isArray(res.data) ? res.data : (res.data?.results || []));
      } else if (section === 'sanidad') {
        const res = await veterinaryService.getTreatments({ animal: animal.id });
        setTreatments(Array.isArray(res.data) ? res.data : (res.data?.results || []));
      } else if (section === 'costos') {
        const res = await costsService.getRecords({ animal: animal.id });
        setCosts(Array.isArray(res.data) ? res.data : (res.data?.results || []));
      }
    } catch (err) {
      console.error(`Error al cargar datos de ${section}:`, err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleMarkAsSoldOrSlaughter = async (nuevoEstado) => {
    if (!animal) return;
    setUpdatingStatus(true);
    try {
      await animalsService.update(animal.id, {
        ...animal,
        estado: nuevoEstado,
      });
      setAnimal((prev) => ({ ...prev, estado: nuevoEstado }));
      setActiveModal(null);
      alert(`Estado del animal actualizado a ${nuevoEstado} con éxito.`);
    } catch (err) {
      console.error('Error al actualizar estado:', err);
      alert('Error al actualizar el estado del animal.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-600 font-medium text-sm">Cargando perfil del bovino...</p>
      </div>
    );
  }

  if (error || !animal) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 bg-white rounded-3xl shadow-lg border border-gray-100 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Animal no encontrado</h2>
        <p className="text-gray-600 text-sm mb-6">{error || 'El animal solicitado no existe en el sistema.'}</p>
        <button
          onClick={() => navigate('/livestock')}
          className="btn btn-primary w-full justify-center"
        >
          <ArrowLeft size={18} /> Volver al Padrón de Ganado
        </button>
      </div>
    );
  }

  // Cálculos rápidos
  const pesoActual = animal.peso_actual || animal.peso_entrada;
  const gananciaTotal = (parseFloat(pesoActual) - parseFloat(animal.peso_entrada)).toFixed(1);
  const estadoColors = {
    ACTIVO: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    VENDIDO: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
    MUERTO: 'bg-red-500/20 text-red-300 border-red-400/30',
  };

  return (
    <div className="max-w-2xl mx-auto pb-16 px-1 md:px-0">
      {/* ─── BARRA DE RETORNO Y ACCIONES RÁPIDAS ─── */}
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-emerald-900 hover:text-emerald-700 font-semibold text-sm transition-colors cursor-pointer py-1 px-2 rounded-lg hover:bg-emerald-50"
        >
          <ArrowLeft size={20} />
          <span>Volver</span>
        </button>
        <span className="text-xs text-gray-500 font-medium">ID Sistema: #{animal.id}</span>
      </div>

      {/* ─── CABECERA PRINCIPAL (VERDE ESMERALDA) ─── */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0e2f1f] via-[#1b4332] to-[#2d6a4f] text-white shadow-2xl p-6 md:p-8 mb-6 border border-emerald-700/40">
        {/* Decoración de fondo */}
        <div className="absolute -top-12 -right-12 w-44 h-44 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Fila superior: Estado y Botón de Favorito */}
        <div className="flex items-center justify-between relative z-10 mb-4">
          <span
            className={`px-3 py-1 text-xs font-extrabold uppercase tracking-wider rounded-full border ${estadoColors[animal.estado] || 'bg-gray-500/20 text-gray-300'}`}
          >
            ● {animal.estado}
          </span>

          <button
            type="button"
            onClick={toggleFavorite}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer shadow-md ${
              isFavorite
                ? 'bg-rose-500 text-white scale-110 shadow-rose-500/40'
                : 'bg-white/15 text-white/80 hover:bg-white/25 hover:text-white'
            }`}
            title={isFavorite ? 'Quitar de favoritos' : 'Marcar como favorito'}
          >
            <Heart size={22} fill={isFavorite ? 'currentColor' : 'none'} strokeWidth={2.2} />
          </button>
        </div>

        {/* Datos Principales: Ícono + Arete + Raza */}
        <div className="flex items-center gap-4 relative z-10 mb-6">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-3xl shadow-inner shrink-0">
            🐂
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white truncate">
              Arete {animal.arete}
            </h1>
            <p className="text-emerald-200 text-sm md:text-base font-medium mt-0.5 truncate">
              {animal.raza} · {animal.edad_meses} meses
            </p>
            {animal.marca && (
              <span className="inline-block mt-1 text-xs bg-emerald-950/60 text-emerald-300 px-2.5 py-0.5 rounded-md font-mono border border-emerald-600/30">
                Hierro: {animal.marca}
              </span>
            )}
          </div>
        </div>

        {/* Tarjetas resumen de métricas clave */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 relative z-10 pt-4 border-t border-white/10 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2.5 border border-white/10">
            <span className="text-[11px] text-emerald-200 block uppercase font-semibold">Peso Actual</span>
            <span className="text-lg md:text-xl font-black text-white">{pesoActual} <span className="text-xs font-normal text-emerald-300">kg</span></span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2.5 border border-white/10">
            <span className="text-[11px] text-emerald-200 block uppercase font-semibold">GMD Actual</span>
            <span className="text-lg md:text-xl font-black text-teal-300">
              {animal.gmd_actual ? `+${animal.gmd_actual}` : '--'} <span className="text-xs font-normal">kg/d</span>
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2.5 border border-white/10">
            <span className="text-[11px] text-emerald-200 block uppercase font-semibold">Lote Asignado</span>
            <span className="text-sm md:text-base font-bold text-white truncate block">
              {animal.lote_detalle?.nombre || 'Sin Lote'}
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-2.5 border border-white/10">
            <span className="text-[11px] text-emerald-200 block uppercase font-semibold">Días en Finca</span>
            <span className="text-lg md:text-xl font-black text-amber-300">{animal.dias_en_finca || 0} <span className="text-xs font-normal">días</span></span>
          </div>
        </div>
      </div>

      {/* ─── CUADRÍCULA DE 2 COLUMNAS CON BOTONES GRANDES DE ACCIÓN ─── */}
      <h2 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-3 px-1">
        Módulos y Gestión del Animal
      </h2>

      <div className="grid grid-cols-2 gap-3.5 mb-6">
        {/* Botón 1: Datos Generales */}
        <button
          type="button"
          onClick={() => openSectionModal('generales')}
          className="group flex flex-col items-center justify-center p-5 rounded-3xl bg-white/90 backdrop-blur-md border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 active:scale-95 text-center cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-3 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300 shadow-sm">
            <FileText size={28} strokeWidth={2.2} />
          </div>
          <span className="text-sm font-bold text-gray-800 group-hover:text-blue-600 transition-colors">
            Datos Generales
          </span>
          <span className="text-xs text-gray-500 mt-0.5">Ficha completa</span>
        </button>

        {/* Botón 2: Pesajes y GMD */}
        <button
          type="button"
          onClick={() => openSectionModal('pesajes')}
          className="group flex flex-col items-center justify-center p-5 rounded-3xl bg-white/90 backdrop-blur-md border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 active:scale-95 text-center cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mb-3 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300 shadow-sm">
            <Scale size={28} strokeWidth={2.2} />
          </div>
          <span className="text-sm font-bold text-gray-800 group-hover:text-amber-600 transition-colors">
            Pesajes y GMD
          </span>
          <span className="text-xs text-gray-500 mt-0.5">
            {animal.pesajes_count ? `${animal.pesajes_count} registros` : 'Curva de peso'}
          </span>
        </button>

        {/* Botón 3: Historial Sanitario */}
        <button
          type="button"
          onClick={() => openSectionModal('sanidad')}
          className="group flex flex-col items-center justify-center p-5 rounded-3xl bg-white/90 backdrop-blur-md border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 active:scale-95 text-center cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-600 flex items-center justify-center mb-3 group-hover:bg-rose-500 group-hover:text-white transition-colors duration-300 shadow-sm">
            <Stethoscope size={28} strokeWidth={2.2} />
          </div>
          <span className="text-sm font-bold text-gray-800 group-hover:text-rose-600 transition-colors">
            Historial Sanitario
          </span>
          <span className="text-xs text-gray-500 mt-0.5">
            {animal.tratamientos_count ? `${animal.tratamientos_count} tratamientos` : 'Vacunas y retiro'}
          </span>
        </button>

        {/* Botón 4: Costos del Animal */}
        <button
          type="button"
          onClick={() => openSectionModal('costos')}
          className="group flex flex-col items-center justify-center p-5 rounded-3xl bg-white/90 backdrop-blur-md border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 active:scale-95 text-center cursor-pointer"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300 shadow-sm">
            <DollarSign size={28} strokeWidth={2.2} />
          </div>
          <span className="text-sm font-bold text-gray-800 group-hover:text-emerald-600 transition-colors">
            Costos del Animal
          </span>
          <span className="text-xs text-gray-500 mt-0.5">Egresos y rentabilidad</span>
        </button>
      </div>

      {/* ─── BOTÓN DESTACADO AL FINAL: PONER EN VENTA / FAENO ─── */}
      <div className="mt-8 pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => setActiveModal('venta')}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-rose-700 text-white font-bold text-base shadow-lg shadow-rose-600/30 hover:shadow-rose-600/50 hover:brightness-105 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3 cursor-pointer"
        >
          <AlertTriangle size={22} />
          <span>Poner en Venta / Marcar para Faeno</span>
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── MODALES DE SECCIÓN ─── */}
      {/* ═══════════════════════════════════════════════════════════════ */}

      {/* Modal 1: Datos Generales */}
      {activeModal === 'generales' && (
        <Modal title={`Ficha Técnica · Arete #${animal.arete}`} onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-2xl border border-gray-100">
              <div>
                <span className="text-gray-500 text-xs block">Raza / Cruce</span>
                <span className="font-bold text-gray-800">{animal.raza}</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Edad aproximada</span>
                <span className="font-bold text-gray-800">{animal.edad_meses} meses</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Marca o Hierro</span>
                <span className="font-bold text-gray-800">{animal.marca || 'Sin marca'}</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Origen / Proveedor</span>
                <span className="font-bold text-gray-800">{animal.origen || 'No especificado'}</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Fecha de Entrada</span>
                <span className="font-bold text-gray-800">{animal.fecha_entrada}</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Precio de Compra</span>
                <span className="font-bold text-emerald-700">{animal.precio_compra} {animal.moneda}</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Peso de Entrada</span>
                <span className="font-bold text-gray-800">{animal.peso_entrada} kg</span>
              </div>
              <div>
                <span className="text-gray-500 text-xs block">Ganancia Acumulada</span>
                <span className="font-bold text-teal-700">+{gananciaTotal} kg</span>
              </div>
            </div>

            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-800 block font-semibold">Lote y Corral</span>
                <span className="text-sm font-bold text-emerald-950">
                  {animal.lote_detalle ? `${animal.lote_detalle.nombre} (${animal.lote_detalle.codigo})` : 'Sin lote'}
                </span>
              </div>
              <button
                onClick={() => navigate('/lots')}
                className="text-xs font-bold text-emerald-700 underline"
              >
                Ver Lote
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal 2: Pesajes y GMD */}
      {activeModal === 'pesajes' && (
        <Modal title={`Historial de Pesajes · Arete #${animal.arete}`} onClose={() => setActiveModal(null)}>
          {loadingDetails ? (
            <p className="text-center py-6 text-gray-500 text-sm">Cargando pesajes...</p>
          ) : weighings.length === 0 ? (
            <div className="text-center py-8">
              <Scale size={40} className="mx-auto text-gray-300 mb-2" />
              <p className="text-gray-600 font-medium">Solo tiene el peso de entrada inicial ({animal.peso_entrada} kg)</p>
              <p className="text-xs text-gray-400 mt-1">Registra nuevos pesajes en el módulo de Pesajes.</p>
              <button
                onClick={() => navigate('/weighing')}
                className="btn btn-primary btn-sm mt-4 inline-flex"
              >
                Ir a Pesajes
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="py-2">Fecha</th>
                    <th className="py-2">Peso (kg)</th>
                    <th className="py-2">Dif (kg)</th>
                    <th className="py-2">GMD (kg/d)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {weighings.map((w) => (
                    <tr key={w.id} className="hover:bg-gray-50">
                      <td className="py-2.5 font-medium">{w.fecha}</td>
                      <td className="py-2.5 font-bold text-gray-800">{w.peso_actual}</td>
                      <td className="py-2.5 text-emerald-600 font-semibold">
                        {w.ganancia_peso ? `+${w.ganancia_peso}` : '--'}
                      </td>
                      <td className="py-2.5 text-teal-600 font-bold">
                        {w.gmd ? `${w.gmd}` : '--'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal>
      )}

      {/* Modal 3: Historial Sanitario */}
      {activeModal === 'sanidad' && (
        <Modal title={`Tratamientos Sanitarios · Arete #${animal.arete}`} onClose={() => setActiveModal(null)}>
          {loadingDetails ? (
            <p className="text-center py-6 text-gray-500 text-sm">Cargando tratamientos...</p>
          ) : treatments.length === 0 ? (
            <div className="text-center py-8">
              <ShieldCheck size={40} className="mx-auto text-emerald-400 mb-2" />
              <p className="text-gray-700 font-bold">Animal sin tratamientos sanitarios</p>
              <p className="text-xs text-gray-400 mt-1">No se registran medicamentos ni periodos de retiro activos.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {treatments.map((t) => (
                <div key={t.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-gray-900">{t.diagnostico}</span>
                    <span className="text-gray-500 font-mono">{t.fecha}</span>
                  </div>
                  <div className="text-gray-600">
                    <p><strong>Dosis:</strong> {t.dosis} · Vía: {t.via_administracion || 'N/A'}</p>
                    <p><strong>Costo:</strong> {t.costo_tratamiento} Bs</p>
                    {t.fecha_apta_faeno && (
                      <p className="mt-1 text-amber-700 font-semibold flex items-center gap-1">
                        <Clock size={12} /> Apto faena a partir de: {t.fecha_apta_faeno}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {/* Modal 4: Costos del Animal */}
      {activeModal === 'costos' && (
        <Modal title={`Costos y Finanzas · Arete #${animal.arete}`} onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs">
            <div className="bg-emerald-50 p-3.5 rounded-2xl border border-emerald-100">
              <div className="flex justify-between items-center mb-1">
                <span className="text-gray-600">Costo de Adquisición / Compra:</span>
                <span className="font-bold text-sm text-gray-900">{animal.precio_compra} {animal.moneda}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Costo por kg inicial:</span>
                <span className="font-semibold text-gray-700">
                  {(parseFloat(animal.precio_compra) / parseFloat(animal.peso_entrada)).toFixed(2)} {animal.moneda}/kg
                </span>
              </div>
            </div>

            <h4 className="font-bold text-gray-700 uppercase tracking-wider text-[11px] pt-2">Gastos Directos Asignados</h4>
            {loadingDetails ? (
              <p className="text-gray-500">Cargando egresos...</p>
            ) : costs.length === 0 ? (
              <p className="text-gray-400 italic">No hay egresos adicionales registrados a este animal.</p>
            ) : (
              <div className="divide-y divide-gray-100">
                {costs.map((c) => (
                  <div key={c.id} className="py-2 flex justify-between items-center">
                    <div>
                      <span className="font-bold text-gray-800 block">{c.descripcion}</span>
                      <span className="text-gray-400">{c.fecha}</span>
                    </div>
                    <span className="font-bold text-red-600">-{c.monto} Bs</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Modal 5: Poner en Venta / Faeno */}
      {activeModal === 'venta' && (
        <Modal title="Marcar Salida del Bovino" onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-sm">
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex gap-3 text-amber-900">
              <AlertTriangle size={24} className="shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">¿Deseas marcar la salida del arete #{animal.arete}?</p>
                <p className="text-xs text-amber-800 mt-1">
                  Al cambiar su estado, el animal dejará de contarse en los censos activos del lote y potrero.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleMarkAsSoldOrSlaughter('VENDIDO')}
                className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <CheckCircle size={18} />
                <span>Confirmar Venta Comercial (Estado: VENDIDO)</span>
              </button>

              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleMarkAsSoldOrSlaughter('VENDIDO')}
                className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
              >
                <AlertTriangle size={18} />
                <span>Marcar para Faeno / Frigorífico</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-full py-2.5 text-gray-500 font-semibold hover:text-gray-700 text-center cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
