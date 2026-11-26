import { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Minus, MapPin, Calendar, PlusCircle, AlertCircle, Scale, Beef } from 'lucide-react';
import { MARKET_MODES, PESO_VIVO_TYPES, MEAT_CUTS, GANCHO_TYPES, DEPARTMENTS_DATA, LAST_UPDATE_DATE } from '../../data/mockPrices';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function MeatPriceRanking() {
  const [marketMode, setMarketMode] = useState('peso_vivo'); // 'peso_vivo', 'gancho', 'cortes'
  const [selectedSubtype, setSelectedSubtype] = useState('novillo_gordo');
  const [userContributionModal, setUserContributionModal] = useState(false);

  // Opciones de subtipo según el modo seleccionado
  const subtypeOptions = useMemo(() => {
    if (marketMode === 'peso_vivo') return PESO_VIVO_TYPES;
    if (marketMode === 'gancho') return GANCHO_TYPES;
    return MEAT_CUTS;
  }, [marketMode]);

  // Al cambiar de modo, ajustar el subtipo por defecto
  const handleModeChange = (modeId) => {
    setMarketMode(modeId);
    if (modeId === 'peso_vivo') setSelectedSubtype('novillo_gordo');
    else if (modeId === 'gancho') setSelectedSubtype('novillo_gancho');
    else setSelectedSubtype('pulpa');
  };

  // Obtener datos ordenados de mayor a menor precio
  const departmentPrices = useMemo(() => {
    const data = DEPARTMENTS_DATA[selectedSubtype] || DEPARTMENTS_DATA.novillo_gordo;
    return [...data].sort((a, b) => b.price - a.price);
  }, [selectedSubtype]);

  const unitText = departmentPrices[0]?.unit || 'Bs/kg';

  // Departamento más alto y más competitivo
  const highestDep = departmentPrices[0];
  const lowestDep = departmentPrices[departmentPrices.length - 1];

  // Configuración del gráfico de barras horizontal
  const chartData = {
    labels: departmentPrices.map((d) => d.department),
    datasets: [
      {
        label: `Precio (${unitText})`,
        data: departmentPrices.map((d) => d.price),
        backgroundColor: departmentPrices.map((d, index) => {
          if (index === 0) return 'rgba(239, 68, 68, 0.85)'; // Rojo más alto
          if (index === departmentPrices.length - 1) return 'rgba(34, 197, 94, 0.85)'; // Verde más bajo
          return 'rgba(59, 130, 246, 0.75)'; // Azul intermedio
        }),
        borderColor: departmentPrices.map((d, index) => {
          if (index === 0) return '#ef4444';
          if (index === departmentPrices.length - 1) return '#22c55e';
          return '#3b82f6';
        }),
        borderWidth: 1.5,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` Precio: Bs. ${context.raw.toFixed(2)} ${unitText}`,
        },
      },
    },
    scales: {
      x: {
        beginAtZero: false,
        min: Math.max(0, Math.floor(departmentPrices[departmentPrices.length - 1]?.price * 0.8 || 10)),
        title: {
          display: true,
          text: `Precio (${unitText})`,
          color: '#6b7280',
          font: { family: 'Inter', size: 12 },
        },
        ticks: { color: '#6b7280' },
        grid: { color: '#f3f4f6' },
      },
      y: {
        ticks: { color: '#374151', font: { family: 'Inter', weight: '600' } },
        grid: { display: false },
      },
    },
  };

  return (
    <section className="meat-ranking-section scroll-mt-24" id="precios-carne">
      <div className="landing-container">
        {/* Section Header */}
        <div className="section-header center">
          <div className="ranking-badge">
            <MapPin size={16} className="text-emerald" />
            <span>INFORMACIÓN DE MERCADO Y GANADO EN PIE — BOLIVIA 🇧🇴</span>
          </div>
          <h2 className="section-title">
            Cotización de <span className="text-gradient-emerald">Peso Vivo y Mercado Ganadero</span>
          </h2>
          <p className="section-description">
            Consulta los precios de referencia del <strong>Ganado en Pie (Peso Vivo)</strong>, <strong>Carne en Gancho</strong> y <strong>Cortes al Consumidor</strong> por departamento.
          </p>
        </div>

        {/* Market Mode Tabs (Peso Vivo vs Gancho vs Cortes) */}
        <div className="market-tabs-bar">
          {MARKET_MODES.map((mode) => (
            <button
              key={mode.id}
              className={`market-tab-btn ${marketMode === mode.id ? 'active' : ''}`}
              onClick={() => handleModeChange(mode.id)}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Filter Controls Bar */}
        <div className="ranking-controls-card glass-card">
          <div className="control-group">
            <label htmlFor="subtype-select">
              {marketMode === 'peso_vivo' ? 'Categoría de Ganado en Pie:' : marketMode === 'gancho' ? 'Tipo en Gancho:' : 'Corte de Carne:'}
            </label>
            <select
              id="subtype-select"
              value={selectedSubtype}
              onChange={(e) => setSelectedSubtype(e.target.value)}
              className="cut-select-dropdown"
            >
              {subtypeOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>

          <div className="update-info-badge">
            <Calendar size={16} />
            <span>Última actualización: <strong>{LAST_UPDATE_DATE}</strong></span>
          </div>
        </div>

        {/* Extreme Cards Summary */}
        <div className="extreme-summary-grid">
          <div className="summary-card card-highest">
            <span className="summary-label">Mayor Cotización Registrada</span>
            <div className="summary-body">
              <span className="summary-dep">{highestDep?.department}</span>
              <span className="summary-price red">Bs. {highestDep?.price.toFixed(2)} / kg</span>
            </div>
            <span className="summary-sub">Mercado de mayor valor comercial ({unitText})</span>
          </div>

          <div className="summary-card card-lowest">
            <span className="summary-label">Zona Productora Más Competitiva</span>
            <div className="summary-body">
              <span className="summary-dep">{lowestDep?.department}</span>
              <span className="summary-price green">Bs. {lowestDep?.price.toFixed(2)} / kg</span>
            </div>
            <span className="summary-sub">Precio base de compra para engordadores ({unitText})</span>
          </div>
        </div>

        {/* Chart + Table Grid */}
        <div className="ranking-content-grid">
          {/* Chart Card */}
          <div className="chart-container-card glass-card">
            <h3 className="chart-card-title">
              Comparativo de {marketMode === 'peso_vivo' ? 'Peso Vivo' : marketMode === 'gancho' ? 'Carne en Gancho' : 'Cortes'} ({unitText})
            </h3>
            <div className="chart-wrapper">
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Table Card */}
          <div className="table-container-card glass-card">
            <div className="table-header-flex">
              <h3 className="chart-card-title">Detalle por Departamento</h3>
              <button
                className="btn btn-sm btn-outline-emerald"
                onClick={() => setUserContributionModal(true)}
              >
                <PlusCircle size={15} /> Aportar precio de mi zona
              </button>
            </div>

            <div className="table-scroll">
              <table className="ranking-table">
                <thead>
                  <tr>
                    <th>Lugar</th>
                    <th>Departamento</th>
                    <th>Cotización ({unitText})</th>
                    <th>Var. Semanal</th>
                    <th>Tendencia</th>
                  </tr>
                </thead>
                <tbody>
                  {departmentPrices.map((d, index) => (
                    <tr key={d.department} className={index === 0 ? 'row-highest' : index === departmentPrices.length - 1 ? 'row-lowest' : ''}>
                      <td><strong>#{index + 1}</strong></td>
                      <td>
                        <span className="dep-name">{d.department}</span>
                      </td>
                      <td>
                        <span className="price-tag">Bs. {d.price.toFixed(2)}</span>
                      </td>
                      <td>
                        <span className={`var-tag ${d.trend === 'up' ? 'text-red' : d.trend === 'down' ? 'text-green' : 'text-gray'}`}>
                          {d.variation}
                        </span>
                      </td>
                      <td>
                        {d.trend === 'up' && <span className="trend-icon red"><TrendingUp size={16} /> Alza</span>}
                        {d.trend === 'down' && <span className="trend-icon green"><TrendingDown size={16} /> Baja</span>}
                        {d.trend === 'stable' && <span className="trend-icon gray"><Minus size={16} /> Estable</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footnote Disclaimer */}
        <div className="ranking-disclaimer">
          <AlertCircle size={16} />
          <p>
            <strong>Nota de referencia:</strong> Precios promedio del <strong>Peso Vivo (Ganado en Pie)</strong> y canal registrados por ganaderos y remitentes en ferias y confinamientos en Bolivia.
          </p>
        </div>
      </div>

      {/* Modal Aportar Precio */}
      {userContributionModal && (
        <div className="modal-backdrop">
          <div className="modal-box glass-card">
            <h3>Registrar Precio de Peso Vivo o Carne</h3>
            <p>Aporta la cotización actual del kilo en pie o gancho en tu feria o estancia ganadera.</p>
            <form onSubmit={(e) => { e.preventDefault(); setUserContributionModal(false); alert('¡Gracias por tu aporte! Tu precio de Peso Vivo ha sido registrado para revisión.'); }}>
              <div className="form-group-landing">
                <label>Tipo de Registro</label>
                <select className="input-landing" value={marketMode} onChange={(e) => handleModeChange(e.target.value)}>
                  <option value="peso_vivo">Ganado en Pie / Peso Vivo (Bs/kg vivo)</option>
                  <option value="gancho">Carne en Gancho (Bs/kg gancho)</option>
                  <option value="cortes">Corte al Consumidor (Bs/kg)</option>
                </select>
              </div>
              <div className="form-group-landing">
                <label>Departamento</label>
                <select className="input-landing">
                  {departmentPrices.map(d => (
                    <option key={d.department} value={d.department}>{d.department}</option>
                  ))}
                </select>
              </div>
              <div className="form-group-landing">
                <label>Cotización por Kilo (Bs)</label>
                <input type="number" step="0.1" placeholder="Ej: 15.50" required className="input-landing" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setUserContributionModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-emerald">Enviar Cotización</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
