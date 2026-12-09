import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { veterinaryService } from '../../services/api';
import {
  Stethoscope, AlertTriangle, CheckCircle2, Pill,
  RefreshCw, Eye, Calendar, ShieldAlert
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import ActionButton, { ActionButtonGroup } from '../../components/ActionButton';

export default function DashboardVeterinario() {
  const navigate = useNavigate();
  const [treatments, setTreatments] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchClinicalData = async () => {
    setLoading(true);
    try {
      const [trtRes, prodRes] = await Promise.all([
        veterinaryService.getTreatments(),
        veterinaryService.getProducts(),
      ]);
      setTreatments(Array.isArray(trtRes.data) ? trtRes.data : (trtRes.data?.results || []));
      setProducts(Array.isArray(prodRes.data) ? prodRes.data : (prodRes.data?.results || []));
    } catch (err) {
      console.error('Error cargando dashboard médico:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClinicalData();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const weekAgoDate = new Date();
  weekAgoDate.setDate(weekAgoDate.getDate() - 7);
  const weekAgo = weekAgoDate.toISOString().split('T')[0];

  const activeTreatments = treatments.filter((t) => (t.fecha_apta_faeno || '') > today);
  const uniqueAnimalsInTreatment = new Set(activeTreatments.map((t) => t.animal)).size;
  const completedThisWeek = treatments.filter(
    (t) => (t.fecha_apta_faeno || '') <= today && (t.fecha_apta_faeno || '') >= weekAgo
  ).length;
  const lowStockProducts = products.filter(
    (p) => p.stock_critico || Number(p.porcentaje_stock) <= 25
  );

  // Animales que requieren atención hoy: retiros activos o próximos a concluir
  const attentionList = treatments
    .filter((t) => (t.fecha_apta_faeno || '') >= today)
    .sort((a, b) => (a.fecha_apta_faeno || '').localeCompare(b.fecha_apta_faeno || ''));

  const kpiCards = [
    {
      label: 'Animales en Tratamiento',
      value: loading ? '…' : uniqueAnimalsInTreatment,
      sub: 'Con seguimiento clínico activo',
      icon: <Stethoscope size={22} />,
      iconClass: 'bg-red-50 text-red-600 border-red-100',
    },
    {
      label: 'Animales en Período de Retiro',
      value: loading ? '…' : activeTreatments.length,
      sub: 'No aptos para faena hoy',
      icon: <AlertTriangle size={22} />,
      iconClass: 'bg-amber-50 text-amber-600 border-amber-100',
    },
    {
      label: 'Completados esta Semana',
      value: loading ? '…' : completedThisWeek,
      sub: 'Altas sanitarias recientes',
      icon: <CheckCircle2 size={22} />,
      iconClass: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    },
    {
      label: 'Alertas de Stock Bajo',
      value: loading ? '…' : lowStockProducts.length,
      sub: 'Fármacos / vacunas críticas',
      icon: <Pill size={22} />,
      iconClass: 'bg-orange-50 text-orange-600 border-orange-100',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Médico Veterinario"
        subtitle="Monitoreo clínico, períodos de retiro y control de inventario farmacológico"
        action={
          <button
            type="button"
            onClick={fetchClinicalData}
            disabled={loading}
            className="btn btn-outline"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            <span>Actualizar</span>
          </button>
        }
      />

      {/* 4 Tarjetas KPI de Salud */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <div
            key={card.label}
            className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow"
          >
            <div
              className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${card.iconClass}`}
            >
              {card.icon}
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 truncate">
                {card.label}
              </span>
              <span className="block text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                {card.value}
              </span>
              <span className="block text-[11px] text-slate-400 truncate">{card.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Tabla: Animales que requieren atención hoy */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50/70">
          <div>
            <h2 className="text-base font-bold text-slate-900 m-0 flex items-center gap-2">
              <ShieldAlert size={18} className="text-amber-600" />
              Animales que requieren atención hoy
            </h2>
            <p className="text-xs text-slate-500 m-0 mt-0.5">
              Animales en período de retiro activo o próximos a finalizar tratamiento
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/veterinary')}
            className="btn btn-primary text-xs py-2 px-4"
          >
            Ir a Sanidad
          </button>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Cargando seguimiento clínico...</div>
        ) : attentionList.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <CheckCircle2 size={36} className="mx-auto text-emerald-500" />
            <p className="text-sm font-medium text-slate-700 m-0">
              No hay animales con tratamientos críticos pendientes hoy.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th>Arete</th>
                  <th>Diagnóstico</th>
                  <th>Fármaco / Vacuna</th>
                  <th>Dosis</th>
                  <th>Apto para Faena</th>
                  <th>Estado</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {attentionList.map((t) => {
                  const endsToday = t.fecha_apta_faeno === today;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="font-bold text-slate-900">#{t.animal_arete}</td>
                      <td className="text-slate-700">{t.diagnostico}</td>
                      <td className="text-slate-600">{t.producto_nombre}</td>
                      <td className="text-slate-600">{t.dosis}</td>
                      <td>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                          <Calendar size={13} className="text-slate-400" />
                          {t.fecha_apta_faeno}
                        </span>
                      </td>
                      <td>
                        {endsToday ? (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Completa retiro hoy
                          </span>
                        ) : (
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            En Retiro
                          </span>
                        )}
                      </td>
                      <td>
                        <ActionButtonGroup>
                          <ActionButton
                            variant="view"
                            tooltip="Ver historial"
                            to={`/animal/${t.animal_arete}`}
                            icon={<Eye size={16} />}
                          />
                        </ActionButtonGroup>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
