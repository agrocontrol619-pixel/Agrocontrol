import { useState, useEffect } from 'react';
import { cattleOffersService } from '../../services/api';
import {
  ShoppingBag,
  Search,
  MessageSquare,
  CheckCircle2,
  Clock,
  XCircle,
  Phone,
  MapPin,
  Scale,
  Calendar,
  Image as ImageIcon,
  RefreshCw,
  UserPlus,
  UserCheck,
  Key,
  Copy,
  Check,
  X,
  AlertTriangle,
  Loader2,
  Sparkles
} from 'lucide-react';

const DEPARTAMENTOS = [
  'Todos',
  'Santa Cruz',
  'Beni',
  'Cochabamba',
  'Tarija',
  'Chuquisaca',
  'La Paz',
  'Pando',
  'Oruro',
  'Potosí'
];

export default function CattleOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('Todos');
  const [selectedStatus, setSelectedStatus] = useState('TODOS');
  const [updatingId, setUpdatingId] = useState(null);
  const [creatingUserId, setCreatingUserId] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  // Estado para el modal de usuario creado exitosamente
  const [createdUserModal, setCreatedUserModal] = useState(null);
  const [copied, setCopied] = useState(false);

  // Alerta de error (ej: teléfono ya registrado)
  const [alertError, setAlertError] = useState('');

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (selectedDept !== 'Todos') params.departamento = selectedDept;
      if (selectedStatus !== 'TODOS') params.estado = selectedStatus;

      const res = await cattleOffersService.getAll(params);
      setOffers(res.data?.results || res.data || []);
    } catch (err) {
      console.error('Error al cargar ofertas:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOffers();
  }, [selectedDept, selectedStatus]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOffers();
  };

  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await cattleOffersService.changeStatus(id, newStatus);
      setOffers(prev =>
        prev.map(item => (item.id === id ? { ...item, estado: newStatus } : item))
      );
    } catch (err) {
      console.error('Error al actualizar estado:', err);
      alert('No se pudo actualizar el estado de la oferta.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateUser = async (offer) => {
    setCreatingUserId(offer.id);
    setAlertError('');
    try {
      const res = await cattleOffersService.createUserFromOffer(offer.id);
      const data = res.data;

      // Actualizar en memoria la oferta modificada
      setOffers(prev =>
        prev.map(item =>
          item.id === offer.id
            ? {
                ...item,
                estado: 'USUARIO_CREADO',
                usuario_creado: data.data?.usuario_creado,
                usuario_creado_username: data.username
              }
            : item
        )
      );

      // Abrir modal con las credenciales
      setCreatedUserModal({
        username: data.username,
        password: data.password,
        nombre: data.nombre,
        telefono: data.telefono,
        departamento: data.departamento
      });
      setCopied(false);
    } catch (err) {
      console.error('Error al crear usuario desde oferta:', err);
      const errorMsg =
        err.response?.data?.error ||
        'Este teléfono ya está registrado en el sistema o hubo un error al generar la cuenta.';
      setAlertError(errorMsg);
      // Auto-ocultar alerta tras 6 segundos
      setTimeout(() => setAlertError(''), 6000);
    } finally {
      setCreatingUserId(null);
    }
  };

  const cleanPhoneForWhatsApp = (rawPhone) => {
    if (!rawPhone) return '';
    let digits = rawPhone.replace(/\D/g, '');
    if (digits.length === 8 && !digits.startsWith('591')) {
      digits = '591' + digits;
    }
    return digits;
  };

  const handleCopyCredentials = () => {
    if (!createdUserModal) return;
    const text = `¡Hola ${createdUserModal.nombre}! Tu cuenta en AgroControl ha sido aprobada con éxito como Comercializador.\n\n🌐 Acceso: https://founder-blazing-antihero.ngrok-free.dev/login\n👤 Usuario: ${createdUserModal.username}\n🔑 Contraseña: ${createdUserModal.password}\n\nIngresa para gestionar tus lotes y ventas.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getStatusBadge = (estado) => {
    switch (estado) {
      case 'PENDIENTE':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock size={13} /> Pendiente
          </span>
        );
      case 'CONTACTADO':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
            <MessageSquare size={13} /> Contactado
          </span>
        );
      case 'COMPRADO':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 size={13} /> Comprado
          </span>
        );
      case 'USUARIO_CREADO':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-slate-900 border border-slate-200">
            <UserCheck size={13} /> Usuario Creado
          </span>
        );
      case 'DESCARTADO':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-stone-300">
            <XCircle size={13} /> Descartado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-700">
            {estado}
          </span>
        );
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Alerta de Error (si el teléfono ya existe) */}
      {alertError && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start justify-between gap-3 text-sm shadow-sm">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <strong className="block font-medium">No se pudo crear la cuenta</strong>
              <span>{alertError}</span>
            </div>
          </div>
          <button onClick={() => setAlertError('')} className="text-red-500 hover:text-red-700">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Encabezado Ease Health */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/40">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-lg bg-emerald-50 text-slate-900">
              <ShoppingBag size={24} />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 font-normal tracking-tight">
                Ofertas de Ganado
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Gestión comercial y aprobación automática de cuentas para ganaderos
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={fetchOffers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-50 text-slate-900 hover:bg-emerald-100 text-sm font-medium transition-colors cursor-pointer w-fit"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Actualizar
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between shadow-sm">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Buscar por ganadero, teléfono o departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filtro Departamento */}
          <div className="relative min-w-[140px]">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none cursor-pointer"
            >
              {DEPARTAMENTOS.map(dept => (
                <option key={dept} value={dept}>
                  {dept === 'Todos' ? 'Todos los Dptos' : dept}
                </option>
              ))}
            </select>
          </div>

          {/* Filtro Estado */}
          <div className="relative min-w-[140px]">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none cursor-pointer"
            >
              <option value="TODOS">Todos los Estados</option>
              <option value="PENDIENTE">Pendientes</option>
              <option value="CONTACTADO">Contactados</option>
              <option value="COMPRADO">Comprados</option>
              <option value="USUARIO_CREADO">Usuario Creado</option>
              <option value="DESCARTADO">Descartados</option>
            </select>
          </div>
        </div>
      </div>

      {/* Contenido Principal: Responsive (Móvil = Tarjetas / PC = Tabla) */}
      {loading ? (
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
          <RefreshCw size={24} className="animate-spin mx-auto mb-2 text-slate-900" />
          Cargando ofertas de ganado...
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-12 text-center">
          <ShoppingBag size={40} className="mx-auto mb-3 text-slate-500/40" />
          <h3 className="text-lg font-sans font-bold text-slate-900 font-medium mb-1">
            No se encontraron ofertas
          </h3>
          <p className="text-sm text-slate-500">
            Aún no hay ofertas registradas con los filtros seleccionados.
          </p>
        </div>
      ) : (
        <>
          {/* ── VISTA DESKTOP: TABLA ── */}
          <div className="hidden lg:block bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-900">
                  <th className="py-3.5 px-4">Ganadero / Contacto</th>
                  <th className="py-3.5 px-4">Ubicación</th>
                  <th className="py-3.5 px-4">Lote & Peso</th>
                  <th className="py-3.5 px-4">Foto</th>
                  <th className="py-3.5 px-4">Estado</th>
                  <th className="py-3.5 px-4 text-right">Acciones de Aprobación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#b1dbb8]/40 text-sm">
                {offers.map((offer) => {
                  const waDigits = cleanPhoneForWhatsApp(offer.telefono);
                  const waText = encodeURIComponent(
                    `Hola ${offer.nombre}, te contactamos desde AgroControl respecto a tu oferta de ${offer.cantidad_cabezas} cabezas de ganado en ${offer.departamento}.`
                  );
                  const waUrl = `https://wa.me/${waDigits}?text=${waText}`;
                  const isUserCreated = !!offer.usuario_creado || offer.estado === 'USUARIO_CREADO';
                  const isCreatingThis = creatingUserId === offer.id;

                  return (
                    <tr key={offer.id} className="hover:bg-slate-50 transition-colors">
                      {/* Ganadero */}
                      <td className="py-4 px-4">
                        <div className="font-medium text-slate-900">{offer.nombre}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Phone size={12} /> {offer.telefono}
                        </div>
                      </td>

                      {/* Ubicación */}
                      <td className="py-4 px-4 text-slate-900">
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-900">
                          <MapPin size={12} /> {offer.departamento}
                        </span>
                      </td>

                      {/* Lote */}
                      <td className="py-4 px-4">
                        <div className="font-medium text-slate-900">{offer.cantidad_cabezas} cabezas</div>
                        <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                          <span>{offer.peso_promedio} kg prom.</span>
                          <span>·</span>
                          <span>{offer.edad_meses || 18} m</span>
                        </div>
                      </td>

                      {/* Foto */}
                      <td className="py-4 px-4">
                        {offer.foto ? (
                          <button
                            type="button"
                            onClick={() => setPreviewImage(offer.foto)}
                            className="group relative w-11 h-11 rounded-lg overflow-hidden border border-slate-200 cursor-pointer"
                          >
                            <img
                              src={offer.foto}
                              alt="Ganado"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                              <ImageIcon size={14} className="text-white" />
                            </div>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-500/60 italic">Sin foto</span>
                        )}
                      </td>

                      {/* Estado */}
                      <td className="py-4 px-4">
                        {getStatusBadge(offer.estado)}
                      </td>

                      {/* Acciones */}
                      <td className="py-4 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2 flex-wrap">
                          {/* Botón WhatsApp */}
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
                            title="Contactar al ganadero por WhatsApp"
                          >
                            <MessageSquare size={13} /> WhatsApp
                          </a>

                          {/* Botón: Aprobar y Crear Cuenta */}
                          {isUserCreated ? (
                            <button
                              disabled
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-slate-900 border border-slate-200 text-xs font-semibold opacity-80 cursor-default"
                            >
                              <UserCheck size={13} /> Usuario Creado
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleCreateUser(offer)}
                              disabled={isCreatingThis}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-60"
                              title="Aprobar oferta y generar credenciales de usuario comercializador"
                            >
                              {isCreatingThis ? (
                                <>
                                  <Loader2 size={13} className="animate-spin" /> Creando...
                                </>
                              ) : (
                                <>
                                  <UserPlus size={13} /> Aprobar y Crear Cuenta
                                </>
                              )}
                            </button>
                          )}

                          {/* Selector rápido de Estado */}
                          <select
                            value={offer.estado}
                            disabled={updatingId === offer.id}
                            onChange={(e) => handleStatusChange(offer.id, e.target.value)}
                            className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 font-medium focus:outline-none cursor-pointer"
                          >
                            <option value="PENDIENTE">Pendiente</option>
                            <option value="CONTACTADO">Contactado</option>
                            <option value="COMPRADO">Comprado</option>
                            <option value="USUARIO_CREADO">Usuario Creado</option>
                            <option value="DESCARTADO">Descartado</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* ── VISTA MÓVIL / TABLET: GRID DE TARJETAS ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
            {offers.map((offer) => {
              const waDigits = cleanPhoneForWhatsApp(offer.telefono);
              const waText = encodeURIComponent(
                `Hola ${offer.nombre}, te contactamos desde AgroControl respecto a tu oferta de ${offer.cantidad_cabezas} cabezas de ganado en ${offer.departamento}.`
              );
              const waUrl = `https://wa.me/${waDigits}?text=${waText}`;
              const isUserCreated = !!offer.usuario_creado || offer.estado === 'USUARIO_CREADO';
              const isCreatingThis = creatingUserId === offer.id;

              return (
                <div
                  key={offer.id}
                  className="bg-white shadow-sm border border-slate-200 rounded-xl p-5 flex flex-col justify-between shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-sans font-bold text-lg text-slate-900 font-normal leading-snug">
                        {offer.nombre}
                      </h3>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                        <Phone size={13} /> {offer.telefono}
                      </div>
                    </div>
                    {getStatusBadge(offer.estado)}
                  </div>

                  {/* Foto e información del lote */}
                  <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200/40">
                    {offer.foto ? (
                      <button
                        type="button"
                        onClick={() => setPreviewImage(offer.foto)}
                        className="w-16 h-16 rounded-lg overflow-hidden border border-slate-200 flex-shrink-0 cursor-pointer"
                      >
                        <img
                          src={offer.foto}
                          alt="Ganado"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-emerald-50 flex items-center justify-center text-slate-900 flex-shrink-0">
                        <Scale size={20} />
                      </div>
                    )}

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin size={12} className="text-slate-900" />
                        <span className="font-medium text-slate-900">{offer.departamento}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        {offer.cantidad_cabezas} cabezas · {offer.peso_promedio} kg
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Edad: {offer.edad_meses || 18} meses
                      </div>
                    </div>
                  </div>

                  {/* Botón principal móvil: Crear cuenta */}
                  <div>
                    {isUserCreated ? (
                      <button
                        disabled
                        className="w-full py-2.5 px-3 rounded-lg bg-emerald-50 text-slate-900 border border-slate-200 text-xs font-semibold flex items-center justify-center gap-2"
                      >
                        <UserCheck size={14} /> Usuario Creado en el Sistema
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleCreateUser(offer)}
                        disabled={isCreatingThis}
                        className="w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                      >
                        {isCreatingThis ? (
                          <>
                            <Loader2 size={14} className="animate-spin" /> Creando cuenta...
                          </>
                        ) : (
                          <>
                            <UserPlus size={14} /> Aprobar y Crear Cuenta
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {/* Acciones secundarias móviles */}
                  <div className="pt-2 border-t border-slate-200/40 flex items-center gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
                    >
                      <MessageSquare size={14} /> WhatsApp
                    </a>

                    <select
                      value={offer.estado}
                      disabled={updatingId === offer.id}
                      onChange={(e) => handleStatusChange(offer.id, e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 font-medium"
                    >
                      <option value="PENDIENTE">Pendiente</option>
                      <option value="CONTACTADO">Contactado</option>
                      <option value="COMPRADO">Comprado</option>
                      <option value="USUARIO_CREADO">Usuario Creado</option>
                      <option value="DESCARTADO">Descartado</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ── MODAL PREMIUM DE CREDENCIALES GENERADAS (Ease Health) ── */}
      {createdUserModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative w-full max-w-lg bg-white shadow-sm border border-slate-200 rounded-[16px] p-6 sm:p-8 space-y-6 shadow-2xl">
            {/* Header del Modal */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-slate-200 text-slate-900 flex items-center justify-center">
                  <Key size={24} />
                </div>
                <div>
                  <h3 className="font-sans font-bold text-2xl text-slate-900 font-normal">
                    Cuenta Creada Exitosamente
                  </h3>
                  <p className="text-xs text-slate-500">
                    Rol asignado: <strong className="text-slate-900">Comercializador</strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCreatedUserModal(null)}
                className="p-1 rounded-full hover:bg-gray-100 text-slate-500"
              >
                <X size={20} />
              </button>
            </div>

            {/* Datos del Ganadero */}
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200/50 space-y-1 text-xs">
              <div className="text-slate-500">
                Ganadero: <strong className="text-slate-900">{createdUserModal.nombre}</strong>
              </div>
              <div className="text-slate-500">
                Departamento: <strong className="text-slate-900">{createdUserModal.departamento}</strong>
              </div>
              <div className="text-slate-500">
                Teléfono: <strong className="text-slate-900">{createdUserModal.telefono}</strong>
              </div>
            </div>

            {/* Credenciales Destacadas */}
            <div className="bg-emerald-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/50 text-xs">
                <span className="text-slate-500 font-semibold uppercase tracking-wider">Usuario (Teléfono)</span>
                <span className="font-mono font-bold text-slate-900 text-sm">
                  {createdUserModal.username}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 font-semibold uppercase tracking-wider">Contraseña Temporal</span>
                <span className="font-mono font-bold text-lg text-slate-900 bg-white px-3 py-1 rounded-lg border border-slate-200">
                  {createdUserModal.password}
                </span>
              </div>
            </div>

            {/* Acciones: Copiar y Enviar por WhatsApp */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg border-2 border-emerald-600 text-slate-900 bg-transparent hover:bg-emerald-50 text-sm font-medium transition-colors cursor-pointer"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? '¡Copiado!' : 'Copiar Credenciales'}
              </button>

              <a
                href={`https://wa.me/${cleanPhoneForWhatsApp(createdUserModal.telefono)}?text=${encodeURIComponent(
                  `¡Hola ${createdUserModal.nombre}! Tu cuenta en AgroControl ha sido aprobada con éxito como Comercializador.\n\n🌐 Acceso: https://founder-blazing-antihero.ngrok-free.dev/login\n👤 Usuario: ${createdUserModal.username}\n🔑 Contraseña: ${createdUserModal.password}\n\nIngresa para gestionar tus lotes y ventas.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors text-center"
              >
                <MessageSquare size={16} /> Enviar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Vista Previa de Imagen */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-2xl max-h-[85vh] bg-white rounded-xl p-2 overflow-hidden shadow-2xl">
            <img
              src={previewImage}
              alt="Vista previa ganado"
              className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
            />
            <p className="text-center text-xs text-slate-500 mt-2">
              Haz clic en cualquier parte para cerrar
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
