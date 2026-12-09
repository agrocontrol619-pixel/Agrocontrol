import { useState, useEffect } from "react";
import {
  Activity, Beef, Layers, Scale, TrendingUp,
  AlertTriangle, DollarSign, Stethoscope, RefreshCw,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import api, { dashboardService } from "../../services/api";
import DashboardMobile from "./DashboardMobile";
import "./Dashboard.css";

ChartJS.register(
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement,
  Title, Tooltip, Legend, Filler
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "#0f172a", font: { family: "Plus Jakarta Sans", size: 12, weight: 600 } } },
    tooltip: { mode: "index", intersect: false },
  },
  scales: {
    x: { ticks: { color: "#64748b", font: { family: "Plus Jakarta Sans" } }, grid: { color: "#f1f5f9" } },
    y: { ticks: { color: "#64748b", font: { family: "Plus Jakarta Sans" } }, grid: { color: "#f1f5f9" } },
  },
};

export default function Dashboard() {
  const [rawStats,       setRawStats]       = useState(null);
  const [kpis,           setKpis]           = useState(null);
  const [weightHistory,  setWeightHistory]  = useState(null);
  const [gmdByLot,       setGmdByLot]       = useState(null);
  const [feedingTrend,   setFeedingTrend]   = useState(null);
  const [costsByLot,     setCostsByLot]     = useState(null);
  const [animalsByState, setAnimalsByState] = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [lastUpdate,     setLastUpdate]     = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, animalsRes, weighingsRes, feedingRes, costsRes] = await Promise.all([
        dashboardService.getStats(),
        api.get("/animals/"),
        api.get("/weighings/"),
        api.get("/feeding-records/"),
        api.get("/cost-records/"),
      ]);

      const stats         = statsRes.data || {};
      const animals       = Array.isArray(animalsRes.data)   ? animalsRes.data   : (animalsRes.data?.results   || []);
      const weighings     = Array.isArray(weighingsRes.data) ? weighingsRes.data : (weighingsRes.data?.results || []);
      const feedingRecords= Array.isArray(feedingRes.data)   ? feedingRes.data   : (feedingRes.data?.results   || []);
      const costRecords   = Array.isArray(costsRes.data)     ? costsRes.data     : (costsRes.data?.results     || []);

      setRawStats(stats);

      // ── KPIs ──────────────────────────────────────────────────────────────
      setKpis([
        { icon: <Beef size={24} />,         label: "Animales Activos",       value: stats.total_animals ?? 0,                                   color: "green"  },
        { icon: <Layers size={24} />,        label: "Lotes Activos",          value: stats.total_lots ?? 0,                                      color: "blue"   },
        { icon: <Scale size={24} />,         label: "Peso Promedio (kg)",      value: stats.avg_weight > 0 ? `${stats.avg_weight}` : "--",        color: "amber"  },
        { icon: <TrendingUp size={24} />,    label: "GMD Promedio (kg/día)",   value: stats.avg_gmd > 0 ? `${stats.avg_gmd}` : "--",              color: "teal"   },
        { icon: <Activity size={24} />,      label: "Consumo Último Día (kg)", value: stats.last_day_feeding > 0 ? `${stats.last_day_feeding}` : "--", color: "purple" },
        { icon: <DollarSign size={24} />,    label: "Costo Acumulado (Bs)",    value: parseInt(stats.total_costs || 0).toLocaleString(),          color: "orange" },
        { icon: <AlertTriangle size={24} />, label: "Alertas Sanitarias",      value: stats.sanitary_alerts ?? 0,                                 color: "red"    },
        { icon: <Stethoscope size={24} />,   label: "Animales en Retiro",      value: stats.animals_in_withdrawal ?? 0,                           color: "rose"   },
        { icon: <Layers size={24} />,        label: "Capacidad Total Instalada", value: stats.total_cattle_capacity > 0 ? `${Math.round(stats.total_cattle_capacity)} cab` : "0 cab", color: "green" },
      ]);

      // ── Gráfico 1: Evolución de peso ──────────────────────────────────────
      const weighingsByDate = {};
      weighings.forEach((w) => {
        if (!weighingsByDate[w.fecha]) weighingsByDate[w.fecha] = [];
        weighingsByDate[w.fecha].push(parseFloat(w.peso_actual));
      });
      const sortedDates = Object.keys(weighingsByDate).sort().slice(-14);
      if (sortedDates.length > 0) {
        setWeightHistory({
          labels: sortedDates,
          datasets: [{
            label: "Peso Promedio (kg)",
            data: sortedDates.map((d) => {
              const arr = weighingsByDate[d];
              return (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1);
            }),
            borderColor: "#059669",
            backgroundColor: "rgba(5, 150, 105, 0.12)",
            tension: 0.3, fill: true,
            pointRadius: 4, pointBackgroundColor: "#059669",
          }],
        });
      } else { setWeightHistory(null); }

      // ── Gráfico 2: GMD por Lote ───────────────────────────────────────────
      const gmdByLotMap = {};
      const gmdCountMap = {};
      weighings.forEach((w) => {
        if (!w.gmd) return;
        const lotName = w.lote_nombre || "Sin Lote";
        if (!gmdByLotMap[lotName]) { gmdByLotMap[lotName] = 0; gmdCountMap[lotName] = 0; }
        gmdByLotMap[lotName] += parseFloat(w.gmd);
        gmdCountMap[lotName]++;
      });
      const lotLabels = Object.keys(gmdByLotMap);
      if (lotLabels.length > 0) {
        setGmdByLot({
          labels: lotLabels,
          datasets: [{
            label: "GMD Promedio (kg/día)",
            data: lotLabels.map((l) => (gmdByLotMap[l] / gmdCountMap[l]).toFixed(2)),
            backgroundColor: ["#059669", "#3b82f6", "#f59e0b", "#8b5cf6", "#0d9488"],
            borderRadius: 6,
          }],
        });
      } else { setGmdByLot(null); }

      // ── Gráfico 3: Consumo alimentación ──────────────────────────────────
      const feedByDate = {};
      feedingRecords.forEach((f) => {
        feedByDate[f.fecha] = (feedByDate[f.fecha] || 0) + parseFloat(f.consumo_total || 0);
      });
      const feedDates = Object.keys(feedByDate).sort().slice(-7);
      if (feedDates.length > 0) {
        setFeedingTrend({
          labels: feedDates,
          datasets: [{
            label: "Consumo Total (kg)",
            data: feedDates.map((d) => feedByDate[d].toFixed(0)),
            backgroundColor: "#059669",
            borderRadius: 6,
          }],
        });
      } else { setFeedingTrend(null); }

      // ── Gráfico 4: Costos por categoría ──────────────────────────────────
      const costByCat = {};
      costRecords.forEach((r) => {
        const cat = r.categoria_nombre || "Otros";
        costByCat[cat] = (costByCat[cat] || 0) + parseFloat(r.monto);
      });
      const catLabels = Object.keys(costByCat);
      if (catLabels.length > 0) {
        setCostsByLot({
          labels: catLabels,
          datasets: [{
            data: catLabels.map((c) => costByCat[c].toFixed(0)),
            backgroundColor: ["#059669", "#3b82f6", "#f59e0b", "#8b5cf6", "#0d9488", "#64748b"],
            borderWidth: 2, borderColor: "#ffffff",
          }],
        });
      } else { setCostsByLot(null); }

      // ── Gráfico 5: Animales por estado ───────────────────────────────────
      const byState = { ACTIVO: 0, VENDIDO: 0, MUERTO: 0 };
      animals.forEach((a) => { if (byState[a.estado] !== undefined) byState[a.estado]++; });
      if (byState.ACTIVO + byState.VENDIDO + byState.MUERTO > 0) {
        setAnimalsByState({
          labels: ["Activos", "Vendidos", "Muertos"],
          datasets: [{
            data: [byState.ACTIVO, byState.VENDIDO, byState.MUERTO],
            backgroundColor: ["#059669", "#3b82f6", "#ef4444"],
            borderWidth: 2, borderColor: "#ffffff",
          }],
        });
      } else { setAnimalsByState(null); }

      setLastUpdate(new Date().toLocaleTimeString("es-BO"));
    } catch (err) {
      console.error("Error al cargar datos del dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  return (
    <div>
      {/* ══════════════════════════════════════════════════════════════
          VISTA MÓVIL  —  visible solo en pantallas < 1024px (lg)
          Muestra: cuadrícula de módulos + KPIs compactos
          Oculta:  KPIs grandes y gráficos
         ══════════════════════════════════════════════════════════════ */}
      <div className="block lg:hidden">
        <DashboardMobile
          stats={rawStats}
          loading={loading}
          onRefresh={fetchDashboardData}
        />
      </div>

      {/* ══════════════════════════════════════════════════════════════
          VISTA ESCRITORIO  —  visible solo en pantallas >= 1024px (lg)
          Muestra: Header + KPI grid + Gráficos analíticos
          Oculta:  Cuadrícula de módulos (la navega el Sidebar)
         ══════════════════════════════════════════════════════════════ */}
      <div className="hidden lg:block">

        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1 className="page-title">Panel Principal</h1>
            <p className="page-subtitle">
              Resumen operativo en tiempo real del confinamiento bovino
              {lastUpdate && <span className="last-update"> · Actualizado: {lastUpdate}</span>}
            </p>
          </div>
          <button
            className="btn btn-outline btn-sm"
            onClick={fetchDashboardData}
            disabled={loading}
            id="btn-refresh-dashboard"
          >
            <RefreshCw size={15} className={loading ? "spin" : ""} />
            Actualizar
          </button>
        </div>

        {/* KPI Grid */}
        <div className="kpi-grid">
          {(kpis || Array(8).fill(null)).map((card, i) => (
            <div key={i} className={`kpi-card kpi-${card?.color || "gray"} ${loading ? "kpi-skeleton" : ""}`}>
              <div className="kpi-icon">{card?.icon || <Activity size={24} />}</div>
              <div className="kpi-body">
                <span className="kpi-value">{loading ? "…" : card?.value ?? "--"}</span>
                <span className="kpi-label">{card?.label || ""}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div className="charts-grid">
          <div className="chart-card glass-card">
            <div className="chart-card-header">
              <h3>Evolución del Peso Promedio</h3>
              <span className="chart-subtitle">Últimos 14 pesajes registrados</span>
            </div>
            <div className="chart-body">
              {weightHistory
                ? <Line data={weightHistory} options={chartDefaults} />
                : <EmptyChart icon={<TrendingUp size={40} strokeWidth={1} />} msg="Sin pesajes registrados aún" />
              }
            </div>
          </div>

          <div className="chart-card glass-card">
            <div className="chart-card-header">
              <h3>GMD Promedio por Lote</h3>
              <span className="chart-subtitle">Ganancia Media Diaria (kg/día)</span>
            </div>
            <div className="chart-body">
              {gmdByLot
                ? <Bar data={gmdByLot} options={chartDefaults} />
                : <EmptyChart icon={<Activity size={40} strokeWidth={1} />} msg="Sin datos de pesaje por lote" />
              }
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="charts-grid charts-grid-3">
          <div className="chart-card glass-card">
            <div className="chart-card-header">
              <h3>Consumo de Alimento</h3>
              <span className="chart-subtitle">Últimos 7 días (kg)</span>
            </div>
            <div className="chart-body chart-body-sm">
              {feedingTrend
                ? <Bar data={feedingTrend} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: false } } }} />
                : <EmptyChart icon={<Scale size={36} strokeWidth={1} />} msg="Sin registros de alimentación" sm />
              }
            </div>
          </div>

          <div className="chart-card glass-card">
            <div className="chart-card-header">
              <h3>Costos por Categoría</h3>
              <span className="chart-subtitle">Distribución de gastos (Bs)</span>
            </div>
            <div className="chart-body chart-body-sm">
              {costsByLot
                ? <Doughnut data={costsByLot} options={{ ...chartDefaults, scales: undefined, cutout: "65%" }} />
                : <EmptyChart icon={<DollarSign size={36} strokeWidth={1} />} msg="Sin costos registrados" sm />
              }
            </div>
          </div>

          <div className="chart-card glass-card">
            <div className="chart-card-header">
              <h3>Animales por Estado</h3>
              <span className="chart-subtitle">Distribución del censo</span>
            </div>
            <div className="chart-body chart-body-sm">
              {animalsByState
                ? <Doughnut data={animalsByState} options={{ ...chartDefaults, scales: undefined, cutout: "65%" }} />
                : <EmptyChart icon={<Beef size={36} strokeWidth={1} />} msg="Sin animales registrados" sm />
              }
            </div>
          </div>
        </div>

      </div>{/* fin hidden lg:block */}
    </div>
  );
}

function EmptyChart({ icon, msg, sm }) {
  return (
    <div className={`chart-empty ${sm ? "sm" : ""}`}>
      {icon}
      <p>{msg}</p>
    </div>
  );
}
