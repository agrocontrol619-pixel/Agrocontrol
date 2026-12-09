import { useState, useEffect } from 'react';
import { cattleOffersService } from '../../services/api';
import {
  Store, Search, MapPin, Scale, Calendar,
  MessageCircle, Phone, Beef, CheckCircle2, ShieldCheck
} from 'lucide-react';

const DEPARTAMENTOS = [
  'Todos', 'Santa Cruz', 'Beni', 'Cochabamba', 'La Paz',
  'Tarija', 'Chuquisaca', 'Oruro', 'Potosí', 'Pando'
];

const CATTLE_FALLBACK_PHOTOS = [
  'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1516467508483-a7212febe31a?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1596733430284-f7437764b1a9?auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80',
];

export default function Marketplace() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('Todos');
  const [requestedContacts, setRequestedContacts] = useState({});

  useEffect(() => {
    fetchMarketplaceOffers();
  }, [selectedDept]);

  const fetchMarketplaceOffers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedDept !== 'Todos') params.departamento = selectedDept;
      if (searchTerm) params.search = searchTerm;

      const res = await cattleOffersService.getMarketplace(params);
      setOffers(res.data || []);
    } catch (err) {
      console.error('Error cargando marketplace:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMarketplaceOffers();
  };

  const handleRequestContact = (offerId) => {
    // Revelar el contacto tras solicitarlo (registro de intención)
    setRequestedContacts(prev => ({ ...prev, [offerId]: true }));
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ── HEADER ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold tracking-wider text-slate-900 uppercase font-sans">
            Mercado Ganadero Mayorista
          </span>
          <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 tracking-tight">
            Marketplace de Ganado Bovino
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Explora tropas y lotes ofertados por otros productores en Bolivia. Solicita contacto directo sin intermediarios.
          </p>
        </div>
      </div>

      {/* ── FILTROS Y BÚSQUEDA ── */}
      <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Buscador */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-96 flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar por nombre o departamento..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-xs focus:border-emerald-600 outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 text-[#fffefc] rounded-lg text-xs font-medium cursor-pointer"
          >
            Buscar
          </button>
        </form>

        {/* Filtro por Departamento */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs text-slate-500 shrink-0 font-medium">Ubicación:</span>
          {DEPARTAMENTOS.slice(0, 5).map(dep => (
            <button
              key={dep}
              onClick={() => setSelectedDept(dep)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 cursor-pointer ${
                selectedDept === dep
                  ? 'bg-emerald-600 text-[#fffefc]'
                  : 'bg-slate-50 border border-slate-200 text-slate-900 hover:bg-emerald-50'
              }`}
            >
              {dep}
            </button>
          ))}
        </div>
      </div>

      {/* ── GRID DE OFERTAS DEL MARKETPLACE ── */}
      {loading ? (
        <div className="p-16 text-center text-sm text-slate-500">Explorando mercado ganadero...</div>
      ) : offers.length === 0 ? (
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-12 text-center space-y-3">
          <Beef size={40} className="mx-auto text-slate-900/30" />
          <h3 className="font-sans font-bold text-lg font-light text-slate-900">No hay ofertas disponibles en este momento</h3>
          <p className="text-xs text-slate-500">Intenta cambiar los filtros de departamento o realiza otra búsqueda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => {
            const hasRequested = requestedContacts[offer.id];
            const cleanPhone = String(offer.telefono || '').replace(/\D/g, '');

            return (
              <div
                key={offer.id}
                className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-200 transition-all"
              >
                {/* Cabecera / Imagen */}
                <div>
                  <div className="relative h-44 bg-slate-50 flex items-center justify-center overflow-hidden">
                    <img
                      src={offer.foto || CATTLE_FALLBACK_PHOTOS[(offer.id || 0) % CATTLE_FALLBACK_PHOTOS.length]}
                      alt={`Ganado ofertado en ${offer.departamento}`}
                      onError={(e) => {
                        const fallback = CATTLE_FALLBACK_PHOTOS[(offer.id || 0) % CATTLE_FALLBACK_PHOTOS.length];
                        if (e.currentTarget.src !== fallback) {
                          e.currentTarget.src = fallback;
                        }
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm border border-slate-200 px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-900 shadow-sm">
                      {offer.departamento}
                    </span>
                  </div>

                  {/* Datos del Lote */}
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-sans font-bold text-slate-900">
                        {offer.cantidad_cabezas} Cabezas de Ganado
                      </h3>
                      <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                        Disponible
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-lg">
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-slate-900/80 block">Peso Promedio</span>
                        <span className="font-semibold text-sm text-slate-900">~{offer.peso_promedio} kg</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-semibold text-slate-900/80 block">Edad Estimada</span>
                        <span className="font-semibold text-sm text-slate-900">
                          {offer.edad_meses ? `${offer.edad_meses} meses` : 'Por confirmar'}
                        </span>
                      </div>
                    </div>

                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-slate-900" />
                      <span>Vendedor verificado en {offer.departamento}</span>
                    </div>
                  </div>
                </div>

                {/* Footer de Contacto (Protegido / Revelación con botón) */}
                <div className="p-5 pt-0">
                  {hasRequested ? (
                    <div className="space-y-2">
                      <div className="p-3 bg-emerald-50 border border-slate-200 rounded-lg text-xs text-slate-900 space-y-1">
                        <div className="font-semibold flex items-center gap-1.5">
                          <CheckCircle2 size={14} />
                          <span>Contacto Habilitado</span>
                        </div>
                        <div className="text-[11px] text-slate-900">
                          <strong>Vendedor:</strong> {offer.nombre}
                        </div>
                        <div className="text-[11px] text-slate-900">
                          <strong>Teléfono:</strong> {offer.telefono}
                        </div>
                      </div>

                      <a
                        href={`https://wa.me/${cleanPhone}?text=Hola%20${encodeURIComponent(offer.nombre)},%20te%20contacto%20desde%20el%20Marketplace%20AgroControl%20por%20tu%20oferta%20de%20${offer.cantidad_cabezas}%20cabezas.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <MessageCircle size={15} />
                        <span>Abrir Chat de WhatsApp</span>
                      </a>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleRequestContact(offer.id)}
                      className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-[#fffefc] text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Phone size={14} />
                      <span>Solicitar Contacto Directo</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
