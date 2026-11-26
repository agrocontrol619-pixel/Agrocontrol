import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cattleOffersService } from '../../services/api';
import {
  PlusCircle, Tag, CheckCircle2, Clock, MapPin,
  TrendingUp, Store, ChevronRight, Phone, Calendar, Beef
} from 'lucide-react';

export default function DashboardComercial() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [myOffers, setMyOffers] = useState([]);

  useEffect(() => {
    fetchMyOffers();
  }, []);

  const fetchMyOffers = async () => {
    try {
      setLoading(true);
      const res = await cattleOffersService.getMyOffers();
      setMyOffers(res.data || []);
    } catch (err) {
      console.error('Error cargando ofertas comerciales:', err);
    } finally {
      setLoading(false);
    }
  };

  const activeOffers = myOffers.filter(o => o.estado !== 'COMPRADO' && o.estado !== 'DESCARTADO');
  const soldOffers = myOffers.filter(o => o.estado === 'COMPRADO');
  const totalHeads = myOffers.reduce((acc, o) => acc + (parseInt(o.cantidad_cabezas) || 0), 0);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* ── BIENVENIDA & ACCIÓN PRINCIPAL ── */}
      <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold tracking-wider text-slate-900 uppercase font-sans">
            Bolsa Ganadera Bolivia 🇧🇴
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold text-slate-900 tracking-tight">
            Bienvenido, {user?.first_name || user?.username}
          </h1>
          <p className="text-sm sm:text-base text-slate-500 max-w-xl">
            Gestiona tus tropas publicadas, conecta con compradores y explora ganado disponible en el Marketplace.
          </p>
        </div>

        {/* Botón Gigante "Publicar Ganado para Venta" */}
        <button
          onClick={() => navigate('/mis-ofertas', { state: { openCreateModal: true } })}
          className="w-full md:w-auto px-6 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-[#fffefc] font-medium text-base sm:text-lg flex items-center justify-center gap-3 transition-all transform active:scale-98 cursor-pointer shadow-sm"
        >
          <PlusCircle size={24} />
          <span>Publicar Ganado para Venta</span>
        </button>
      </div>

      {/* ── TARJETAS DE RESUMEN COMERCIAL (Sin KPIs técnicos/GMD) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Ofertas Activas */}
        <div className="bg-emerald-50 border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Ofertas Activas</span>
            <div className="text-3xl font-sans font-bold text-slate-900 font-light">
              {loading ? '...' : activeOffers.length}
            </div>
            <span className="text-xs text-slate-900/80">Listas para negociación</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white shadow-sm text-slate-900 flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>

        {/* Cabezas en Venta */}
        <div className="bg-blue-50 border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Total Cabezas</span>
            <div className="text-3xl font-sans font-bold text-slate-900 font-light">
              {loading ? '...' : totalHeads}
            </div>
            <span className="text-xs text-slate-900/80">Bovinos ofertados</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-white shadow-sm text-slate-900 flex items-center justify-center">
            <Beef size={24} />
          </div>
        </div>

        {/* Ventas Concretadas */}
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Concretadas</span>
            <div className="text-3xl font-sans font-bold text-slate-900 font-light">
              {loading ? '...' : soldOffers.length}
            </div>
            <span className="text-xs text-slate-500">Tropas compradas</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-slate-900 flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {/* ── SECCIONES RÁPIDAS: MIS OFERTAS RECIENTES & ACCESO AL MARKETPLACE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mis Ofertas Recientes (2 cols) */}
        <div className="lg:col-span-2 bg-white shadow-sm border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag size={20} className="text-slate-900" />
              <h2 className="text-lg font-sans font-bold text-slate-900">Mis Ofertas Publicadas</h2>
            </div>
            <button
              onClick={() => navigate('/mis-ofertas')}
              className="text-xs font-semibold text-slate-900 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Ver todas <ChevronRight size={14} />
            </button>
          </div>

          {loading ? (
            <div className="py-8 text-center text-sm text-slate-500">Cargando ofertas...</div>
          ) : myOffers.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl space-y-3">
              <Beef size={36} className="mx-auto text-slate-900/40" />
              <p className="text-sm text-slate-500">Aún no has publicado ganado para venta.</p>
              <button
                onClick={() => navigate('/mis-ofertas', { state: { openCreateModal: true } })}
                className="px-4 py-2 text-xs font-medium bg-emerald-600 text-[#fffefc] rounded-lg hover:bg-emerald-700 transition-colors"
              >
                Publicar mi primer lote
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#efeeeb]">
              {myOffers.slice(0, 4).map((offer) => (
                <div key={offer.id} className="py-3.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    {offer.foto ? (
                      <img
                        src={offer.foto}
                        alt="Foto Ganado"
                        className="w-12 h-12 object-cover rounded-lg border border-slate-200"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-emerald-50 text-slate-900 flex items-center justify-center font-bold text-xs">
                        {offer.cantidad_cabezas}c
                      </div>
                    )}
                    <div>
                      <div className="font-medium text-sm text-slate-900">
                        {offer.cantidad_cabezas} Cabezas en {offer.departamento}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span>~{offer.peso_promedio} kg prom.</span>
                        {offer.edad_meses && <span>• {offer.edad_meses} meses</span>}
                      </div>
                    </div>
                  </div>

                  <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                    offer.estado === 'COMPRADO' ? 'bg-emerald-100 text-emerald-800' :
                    offer.estado === 'CONTACTADO' ? 'bg-blue-100 text-blue-800' :
                    'bg-amber-100 text-amber-800'
                  }`}>
                    {offer.estado}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Acceso Directo al Marketplace (1 col) */}
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-slate-900 flex items-center justify-center">
              <Store size={22} />
            </div>
            <h3 className="text-lg font-sans font-bold text-slate-900">Explora el Marketplace</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Consulta tropas disponibles publicadas por otros ganaderos en Santa Cruz, Beni, Tarija y más departamentos. Solicita contacto directo.
            </p>
          </div>

          <button
            onClick={() => navigate('/marketplace')}
            className="w-full py-3 rounded-lg border border-emerald-600 text-slate-900 hover:bg-emerald-50 text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Ir al Mercado Ganadero</span>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
