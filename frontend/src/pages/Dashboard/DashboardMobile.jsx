import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers, Beef, Scale, Wheat, Stethoscope, DollarSign,
  Search, RefreshCw, TrendingUp, Sparkles, AlertCircle
} from 'lucide-react';
import CardModulo from '../../components/CardModulo';

export default function DashboardMobile({ stats, loading, onRefresh }) {
  const navigate = useNavigate();
  const [quickSearchArete, setQuickSearchArete] = useState('');

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (quickSearchArete.trim()) {
      navigate(`/animal/${encodeURIComponent(quickSearchArete.trim())}`);
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-8 w-full max-w-full">
      {/* ── BANNER SUPERIOR CON SALUDO Y REFRESH ── */}
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-600 flex items-center gap-1.5 font-sans">
            <Sparkles size={13} className="text-emerald-600" /> AgroControl Mobile
          </span>
          <h1 className="text-2xl font-sans font-bold text-slate-900 tracking-tight">Panel de Control</h1>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm active:scale-95 transition-all cursor-pointer"
          title="Actualizar datos"
        >
          <RefreshCw size={17} className={loading ? 'animate-spin text-emerald-600' : ''} />
        </button>
      </div>

      {/* ── BUSCADOR RÁPIDO DE ANIMAL / ARETE ── */}
      <form onSubmit={handleQuickSearch} className="relative">
        <input
          type="text"
          value={quickSearchArete}
          onChange={(e) => setQuickSearchArete(e.target.value)}
          placeholder="Buscar arete (Ej: N-001) para ver perfil..."
          style={{ paddingLeft: '2.75rem', paddingRight: '4rem' }}
          className="w-full py-2.5 rounded-lg bg-white border border-slate-200 shadow-sm text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-all font-sans"
        />
        <Search size={18} style={{ zIndex: 3 }} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors cursor-pointer"
        >
          Ir
        </button>
      </form>

      {/* ── TARJETAS DE KPI COMPACTAS (Modern AgriTech: blancas, sombra suave, ícono pastel) ── */}
      <div className="grid grid-cols-2 gap-3">
        {/* KPI 1: Animales Activos */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-sans">Censo Activo</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Beef size={16} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-sans font-bold text-slate-900 tracking-tight block">
              {loading ? '…' : stats?.total_animals ?? 0}
            </span>
            <span className="text-[11px] text-slate-500 font-sans">Animales en engorde</span>
          </div>
        </div>

        {/* KPI 2: Peso Promedio */}
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider font-sans">Peso Promedio</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <Scale size={16} />
            </div>
          </div>
          <div>
            <span className="text-2xl font-sans font-bold text-slate-900 tracking-tight block">
              {loading ? '…' : (stats?.avg_weight > 0 ? `${stats.avg_weight} kg` : '--')}
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 font-sans">
              <TrendingUp size={12} />
              GMD: {stats?.avg_gmd > 0 ? `+${stats.avg_gmd} kg/d` : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* ── CUADRÍCULA DE MÓDULOS PRINCIPALES ── */}
      <div>
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-3 px-1 font-sans">
          Módulos del Sistema
        </h2>

        <div className="modules-grid-mobile">
          {/* 1. Lotes */}
          <CardModulo
            titulo="Lotes"
            subtitulo={`${stats?.total_lots ?? 0} corrales`}
            icono={Layers}
            color="blue"
            ruta="/lots"
          />

          {/* 2. Padrón de Ganado */}
          <CardModulo
            titulo="Padrón Ganado"
            subtitulo="Inventario bovino"
            icono={Beef}
            color="green"
            ruta="/livestock"
          />

          {/* 3. Pesajes */}
          <CardModulo
            titulo="Pesajes"
            subtitulo="Control y GMD"
            icono={Scale}
            color="orange"
            ruta="/weighing"
          />

          {/* 4. Alimentación */}
          <CardModulo
            titulo="Alimentación"
            subtitulo="Dietas y raciones"
            icono={Wheat}
            color="purple"
            ruta="/feeding"
          />

          {/* 5. Sanidad */}
          <CardModulo
            titulo="Sanidad"
            subtitulo="Vacunas y retiro"
            icono={Stethoscope}
            color="rose"
            ruta="/veterinary"
            badge={stats?.sanitary_alerts > 0 ? `${stats.sanitary_alerts} alertas` : null}
          />

          {/* 6. Costos */}
          <CardModulo
            titulo="Costos"
            subtitulo="Finanzas y gastos"
            icono={DollarSign}
            color="yellow"
            ruta="/costs"
          />
        </div>
      </div>

      {/* Alerta Sanitaria Compacta */}
      {stats?.animals_in_withdrawal > 0 && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 shadow-sm flex items-center gap-3 text-red-900">
          <AlertCircle size={20} className="shrink-0 text-red-600" />
          <div className="text-xs font-sans">
            <span className="font-bold block mb-0.5">Alerta de Periodo de Retiro</span>
            <span className="text-red-700">
              Hay {stats.animals_in_withdrawal} animal(es) con tratamiento sanitario activo no aptos para faena.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
