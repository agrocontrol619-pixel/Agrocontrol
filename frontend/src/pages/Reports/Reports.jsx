import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText, Download, Printer, Calendar, RefreshCw,
  Layers, Beef, Scale, DollarSign, TrendingUp, TrendingDown,
  BarChart3, Inbox, ShieldCheck, AlertTriangle, MapPin, Award
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../../services/api';
import './Reports.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const MONTHS_ES = [
  { value: 0, label: 'Todo el año' },
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
];

const DOUGHNUT_COLORS = [
  '#059669', '#0284c7', '#d97706', '#7c3aed',
  '#e11d48', '#0d9488', '#ea580c', '#4f46e5',
];

export default function Reports() {
  const now = new Date();
  const [activeTab, setActiveTab] = useState('financial');

  // Estados de Tablas/Exportación
  const [reportType, setReportType] = useState('general');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [selectedLot, setSelectedLot] = useState('all');

  // Estados Financieros
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [pricePerKg, setPricePerKg] = useState('15.50');
  const [financialData, setFinancialData] = useState(null);
  const [loadingFinancial, setLoadingFinancial] = useState(true);

  // Estados Engorde, Nutrición, Sanidad y Potreros
  const [lotWeights, setLotWeights] = useState([]);
  const [loadingLotWeights, setLoadingLotWeights] = useState(true);
  const [zooData, setZooData] = useState(null);
  const [loadingZoo, setLoadingZoo] = useState(true);
  const [healthData, setHealthData] = useState(null);
  const [loadingHealth, setLoadingHealth] = useState(true);

  // Datos base para exportación
  const [loading, setLoading] = useState(true);
  const [lots, setLots] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [weighings, setWeighings] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [costs, setCosts] = useState([]);

  const fetchFinancialSummary = useCallback(async (month, year, price) => {
    setLoadingFinancial(true);
    try {
      const parsedPrice = parseFloat(price);
      const queryPrice = !Number.isNaN(parsedPrice) && parsedPrice > 0 ? parsedPrice : 15.5;
      const res = await api.get(
        `/reports/financial-summary/?month=${month}&year=${year}&price_per_kg=${queryPrice}`
      );
      setFinancialData(res.data);
    } catch (err) {
      console.error('Error al cargar balance financiero:', err);
      setFinancialData(null);
    } finally {
      setLoadingFinancial(false);
    }
  }, []);

  const fetchAnalyticsSections = useCallback(async () => {
    setLoadingLotWeights(true);
    setLoadingZoo(true);
    setLoadingHealth(true);
    try {
      const [weightsRes, zooRes, healthRes] = await Promise.all([
        api.get('/reports/lot-weights/'),
        api.get('/reports/zootechnical/'),
        api.get('/reports/health-pastures/'),
      ]);
      setLotWeights(Array.isArray(weightsRes.data) ? weightsRes.data : []);
      setZooData(zooRes.data || null);
      setHealthData(healthRes.data || null);
    } catch (err) {
      console.error('Error al cargar analítica avanzada:', err);
    } finally {
      setLoadingLotWeights(false);
      setLoadingZoo(false);
      setLoadingHealth(false);
    }
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [lotsRes, animalsRes, weighingsRes, treatmentsRes, costsRes] = await Promise.all([
        api.get('/lots/'),
        api.get('/animals/'),
        api.get('/weighings/'),
        api.get('/treatments/'),
        api.get('/cost-records/'),
      ]);

      setLots(lotsRes.data || []);
      setAnimals(animalsRes.data || []);
      setWeighings(weighingsRes.data || []);
      setTreatments(treatmentsRes.data || []);
      setCosts(costsRes.data || []);
    } catch (err) {
      console.error('Error al cargar datos para reportes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
    fetchAnalyticsSections();
  }, [fetchAnalyticsSections]);

  useEffect(() => {
    fetchFinancialSummary(selectedMonth, selectedYear, pricePerKg);
  }, [selectedMonth, selectedYear, pricePerKg, fetchFinancialSummary]);

  const handleRefreshAll = () => {
    fetchReportData();
    fetchAnalyticsSections();
    fetchFinancialSummary(selectedMonth, selectedYear, pricePerKg);
  };

  // Filtrado de tablas para exportación
  const filteredAnimals = animals.filter((a) => {
    const lotId = a.lote?.id || a.lote;
    if (selectedLot !== 'all' && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  const filteredWeighings = weighings.filter((w) => {
    if (dateStart && w.fecha < dateStart) return false;
    if (dateEnd && w.fecha > dateEnd) return false;
    const lotId = w.lote_id || w.animal?.lote;
    if (selectedLot !== 'all' && lotId && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  const filteredCosts = costs.filter((c) => {
    if (dateStart && c.fecha < dateStart) return false;
    if (dateEnd && c.fecha > dateEnd) return false;
    const lotId = c.lote?.id || c.lote;
    if (selectedLot !== 'all' && lotId && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  const filteredTreatments = treatments.filter((t) => {
    const tFecha = t.fecha || t.fecha_aplicacion;
    if (dateStart && tFecha < dateStart) return false;
    if (dateEnd && tFecha > dateEnd) return false;
    const lotId = t.lote_id || t.animal?.lote;
    if (selectedLot !== 'all' && lotId && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (reportType === 'general' || reportType === 'livestock') {
      csvContent += 'Arete,Raza,Estado,Peso Entrada (kg),Peso Actual (kg),Lote\n';
      filteredAnimals.forEach((a) => {
        const lotName = a.lote_detalle?.nombre || a.lote?.nombre || a.lote_nombre || 'Sin Lote';
        csvContent += `"${a.arete || a.numero_arete}","${a.raza}","${a.estado || a.status}","${a.peso_entrada || a.peso_inicial || 0}","${a.peso_actual || a.ultimo_peso || a.peso_entrada || 0}","${lotName}"\n`;
      });
    } else if (reportType === 'weighing') {
      csvContent += 'Fecha,Animal (Arete),Peso Anterior (kg),Peso Actual (kg),Ganancia (kg),GMD (kg/dia)\n';
      filteredWeighings.forEach((w) => {
        csvContent += `"${w.fecha}","${w.animal_arete || w.animal}","${w.peso_anterior || ''}","${w.peso_actual}","${w.ganancia_peso || w.ganancia || ''}","${w.gmd || ''}"\n`;
      });
    } else if (reportType === 'costs') {
      csvContent += 'Fecha,Categoria,Descripcion,Monto (Bs),Asociado A\n';
      filteredCosts.forEach((c) => {
        const asociacion = c.lote_codigo ? `Lote ${c.lote_codigo}` : c.animal_arete ? `Animal #${c.animal_arete}` : 'Gasto General';
        csvContent += `"${c.fecha}","${c.categoria_nombre || 'General'}","${c.descripcion || c.concepto || ''}","${c.monto}","${asociacion}"\n`;
      });
    } else if (reportType === 'sanitary') {
      csvContent += 'Fecha,Animal,Diagnostico,Producto,Dosis,Apto Faeno,Costo (Bs)\n';
      filteredTreatments.forEach((t) => {
        csvContent += `"${t.fecha || t.fecha_aplicacion}","${t.animal_arete || t.animal}","${t.diagnostico || ''}","${t.producto_nombre || 'N/A'}","${t.dosis}","${t.fecha_apta_faeno || 'Apto'}","${t.costo_tratamiento || 0}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `reporte_${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedMonthLabel = MONTHS_ES.find((m) => m.value === selectedMonth)?.label || '';

  return (
    <div className="reports-container">
      {/* Header */}
      <div className="reports-header no-print">
        <div>
          <h1 className="page-title">Reportes y Analítica</h1>
          <p className="page-subtitle">Inteligencia financiera, zootécnica, sanitaria y exportación del hato</p>
        </div>
        <div className="reports-actions">
          <button className="btn btn-outline" onClick={handleRefreshAll} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} /> Actualizar
          </button>
          <button className="btn btn-secondary" onClick={handleExportCSV}>
            <Download size={16} /> Exportar CSV
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            <Printer size={16} /> Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Pestañas de Navegación */}
      <div className="reports-tabs no-print" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'financial'}
          className={`reports-tab-btn ${activeTab === 'financial' ? 'active' : ''}`}
          onClick={() => setActiveTab('financial')}
        >
          <DollarSign size={16} /> Financiero
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'zootechnical'}
          className={`reports-tab-btn ${activeTab === 'zootechnical' ? 'active' : ''}`}
          onClick={() => setActiveTab('zootechnical')}
        >
          <TrendingUp size={16} /> Engorde y Nutrición
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'health'}
          className={`reports-tab-btn ${activeTab === 'health' ? 'active' : ''}`}
          onClick={() => setActiveTab('health')}
        >
          <ShieldCheck size={16} /> Sanidad y Potreros
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'export'}
          className={`reports-tab-btn ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          <FileText size={16} /> Detalle y Exportación
        </button>
      </div>

      {/* =========================================================
          PESTAÑA 1: FINANCIERO
         ========================================================= */}
      {activeTab === 'financial' && (
        <section className="analytics-section-card">
          <div className="analytics-section-header">
            <div className="analytics-title-group">
              <div className="analytics-title-icon">
                <DollarSign size={20} />
              </div>
              <div>
                <h2 className="analytics-section-title">Balance Financiero e Inversión</h2>
                <p className="analytics-section-subtitle">
                  Costos operativos (gastos, alimentación y sanidad) frente al valor estimado del inventario activo
                </p>
              </div>
            </div>

            <div className="period-selector no-print">
              <select
                aria-label="Mes del reporte financiero"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
              >
                {MONTHS_ES.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
              <select
                aria-label="Año del reporte financiero"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
              >
                {[selectedYear - 2, selectedYear - 1, selectedYear, selectedYear + 1].map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
              <label className="price-sim-input" title="Simular precio de venta por kg vivo">
                <span>Bs/kg:</span>
                <input
                  type="number"
                  step="0.10"
                  min="1"
                  value={pricePerKg}
                  onChange={(e) => setPricePerKg(e.target.value)}
                />
              </label>
            </div>
          </div>

          {loadingFinancial ? (
            <div>
              <div className="skeleton-grid">
                <div className="skeleton-box skeleton-kpi" />
                <div className="skeleton-box skeleton-kpi" />
                <div className="skeleton-box skeleton-kpi" />
                <div className="skeleton-box skeleton-kpi" />
              </div>
              <div className="skeleton-box skeleton-chart" />
            </div>
          ) : !financialData || (!financialData.has_costs && Number(financialData.valor_ganado) === 0) ? (
            <div className="analytics-empty-state">
              <Inbox size={36} strokeWidth={1.6} />
              <h4>Sin datos financieros para {selectedMonthLabel} {selectedYear}</h4>
              <p>
                No se encontraron costos registrados ni animales activos valorizados en el período seleccionado.
              </p>
            </div>
          ) : (
            <>
              <div className="financial-kpi-grid">
                <div className="financial-kpi-card kpi-costs">
                  <div className="kpi-label-row">
                    <span>Costos del Período</span>
                    <TrendingDown size={18} color="#c2410c" />
                  </div>
                  <span className="kpi-amount">
                    Bs. {Number(financialData.total_costos || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="kpi-meta">
                    Alim: Bs. {Number(financialData.costo_alimentacion || 0).toLocaleString('es-BO')} · Sanidad: Bs. {Number(financialData.costo_sanidad || 0).toLocaleString('es-BO')}
                  </span>
                </div>

                <div className="financial-kpi-card kpi-value">
                  <div className="kpi-label-row">
                    <span>Valor del Ganado</span>
                    <Beef size={18} color="#1d4ed8" />
                  </div>
                  <span className="kpi-amount">
                    Bs. {Number(financialData.valor_ganado || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="kpi-meta">
                    {financialData.active_animals_count} cabezas × Bs. {Number(financialData.precio_promedio_kg || 15.5).toFixed(2)}/kg
                  </span>
                </div>

                <div className={`financial-kpi-card ${Number(financialData.balance_neto) >= 0 ? 'kpi-profit' : 'kpi-loss'}`}>
                  <div className="kpi-label-row">
                    <span>Balance Neto ({financialData.status})</span>
                    {Number(financialData.balance_neto) >= 0 ? (
                      <TrendingUp size={18} color="#047857" />
                    ) : (
                      <TrendingDown size={18} color="#b91c1c" />
                    )}
                  </div>
                  <span className="kpi-amount">
                    {Number(financialData.balance_neto) >= 0 ? '+' : ''}Bs.{' '}
                    {Number(financialData.balance_neto || 0).toLocaleString('es-BO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="kpi-meta">Valor del Ganado − Costos del Período</span>
                </div>

                <div className="financial-kpi-card kpi-roi">
                  <div className="kpi-label-row">
                    <span>ROI sobre Inversión Total</span>
                    <Award size={18} color="#6d28d9" />
                  </div>
                  <span className="kpi-amount">
                    {Number(financialData.roi_percent || 0) >= 0 ? '+' : ''}
                    {Number(financialData.roi_percent || 0).toFixed(2)}%
                  </span>
                  <span className="kpi-meta">
                    Inversión (Compra + Costos): Bs. {Number(financialData.inversion_total || 0).toLocaleString('es-BO', { maximumFractionDigits: 0 })}
                  </span>
                </div>
              </div>

              {!financialData.has_costs ? (
                <div className="analytics-empty-state">
                  <Inbox size={32} strokeWidth={1.6} />
                  <h4>No hay costos registrados en {selectedMonthLabel} {selectedYear}</h4>
                  <p>
                    Cambia el selector a <strong>Todo el año</strong> o registra gastos en Costos/Alimentación para ver las gráficas comparativas.
                  </p>
                </div>
              ) : (
                <div className="analytics-two-col">
                  <div className="analytics-chart-box">
                    <Bar
                      data={{
                        labels: ['Costos del Período', 'Compra Ganado', 'Valor del Ganado'],
                        datasets: [
                          {
                            label: 'Monto (Bs)',
                            data: [
                              Number(financialData.total_costos || 0),
                              Number(financialData.inversion_compra || 0),
                              Number(financialData.valor_ganado || 0),
                            ],
                            backgroundColor: [
                              'rgba(234, 88, 12, 0.82)',
                              'rgba(59, 130, 246, 0.82)',
                              'rgba(5, 150, 105, 0.85)',
                            ],
                            borderColor: ['#ea580c', '#2563eb', '#059669'],
                            borderWidth: 1,
                            borderRadius: 8,
                            maxBarThickness: 64,
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { display: false },
                          title: { display: true, text: 'Comparativa Financiera (Bs)', color: '#334155' },
                          tooltip: {
                            callbacks: {
                              label: (ctx) =>
                                `Bs. ${Number(ctx.parsed.y || 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}`,
                            },
                          },
                        },
                        scales: {
                          y: {
                            beginAtZero: true,
                            grid: { color: '#f1f5f9' },
                            ticks: { callback: (v) => `Bs. ${Number(v).toLocaleString('es-BO')}` },
                          },
                          x: { grid: { display: false } },
                        },
                      }}
                    />
                  </div>

                  <div className="analytics-chart-box">
                    <Doughnut
                      data={{
                        labels: (financialData.cost_breakdown || []).map((c) => c.label),
                        datasets: [
                          {
                            data: (financialData.cost_breakdown || []).map((c) => Number(c.total || 0)),
                            backgroundColor: DOUGHNUT_COLORS,
                            borderWidth: 2,
                            borderColor: '#ffffff',
                          },
                        ],
                      }}
                      options={{
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                          legend: { position: 'right', labels: { boxWidth: 12, font: { size: 11 } } },
                          title: { display: true, text: 'Distribución de Costos Operativos', color: '#334155' },
                          tooltip: {
                            callbacks: {
                              label: (ctx) =>
                                `${ctx.label}: Bs. ${Number(ctx.parsed || 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}`,
                            },
                          },
                        },
                      }}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      )}

      {/* =========================================================
          PESTAÑA 2: ENGORDE Y NUTRICIÓN (ZOOTECNIA)
         ========================================================= */}
      {activeTab === 'zootechnical' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="analytics-two-col">
            {/* Peso Promedio por Lote */}
            <section className="analytics-section-card">
              <div className="analytics-section-header">
                <div className="analytics-title-group">
                  <div className="analytics-title-icon">
                    <BarChart3 size={20} />
                  </div>
                  <div>
                    <h2 className="analytics-section-title">Peso Promedio por Lote</h2>
                    <p className="analytics-section-subtitle">Último pesaje registrado en lotes activos</p>
                  </div>
                </div>
              </div>

              {loadingLotWeights ? (
                <div className="skeleton-box skeleton-chart" />
              ) : lotWeights.length === 0 ? (
                <div className="analytics-empty-state">
                  <Inbox size={32} />
                  <h4>Sin lotes activos</h4>
                  <p>Activa un lote y asigna animales para visualizar su peso promedio.</p>
                </div>
              ) : (
                <div className="analytics-chart-box lot-weights-chart-box">
                  <Bar
                    data={{
                      labels: lotWeights.map((item) => item.lote),
                      datasets: [
                        {
                          label: 'Peso Promedio (kg)',
                          data: lotWeights.map((item) => Number(item.peso_promedio || 0)),
                          backgroundColor: 'rgba(16, 185, 129, 0.82)',
                          borderColor: '#059669',
                          borderWidth: 1,
                          borderRadius: 6,
                          maxBarThickness: 28,
                        },
                      ],
                    }}
                    options={{
                      indexAxis: 'y',
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        x: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: (v) => `${v} kg` } },
                        y: { grid: { display: false } },
                      },
                    }}
                  />
                </div>
              )}
            </section>

            {/* Evolución GMD vs Meta */}
            <section className="analytics-section-card">
              <div className="analytics-section-header">
                <div className="analytics-title-group">
                  <div className="analytics-title-icon">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <h2 className="analytics-section-title">Evolución de GMD vs. Meta</h2>
                    <p className="analytics-section-subtitle">Ganancia Media Diaria mensual (kg/día)</p>
                  </div>
                </div>
              </div>

              {loadingZoo ? (
                <div className="skeleton-box skeleton-chart" />
              ) : !zooData?.gmd_trend?.length ? (
                <div className="analytics-empty-state">
                  <Inbox size={32} />
                  <h4>Sin histórico de GMD</h4>
                  <p>Registra al menos dos pesajes en los animales para graficar la tendencia de GMD.</p>
                </div>
              ) : (
                <div className="analytics-chart-box lot-weights-chart-box">
                  <Line
                    data={{
                      labels: zooData.gmd_trend.map((p) => p.periodo),
                      datasets: [
                        {
                          label: 'GMD Real (kg/d)',
                          data: zooData.gmd_trend.map((p) => Number(p.gmd_promedio)),
                          borderColor: '#059669',
                          backgroundColor: 'rgba(5, 150, 105, 0.15)',
                          tension: 0.3,
                          fill: true,
                        },
                        {
                          label: 'Meta GMD (kg/d)',
                          data: zooData.gmd_trend.map((p) => Number(p.meta_gmd)),
                          borderColor: '#f59e0b',
                          borderDash: [6, 6],
                          pointRadius: 0,
                        },
                      ],
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      scales: {
                        y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                        x: { grid: { display: false } },
                      },
                    }}
                  />
                </div>
              )}
            </section>
          </div>

          {/* Tabla ICA por Lote */}
          <section className="analytics-section-card">
            <h3 className="analytics-section-title" style={{ marginBottom: '12px' }}>
              Conversión Alimenticia (ICA) y Peso Promedio por Lote
            </h3>
            {loadingZoo ? (
              <div className="skeleton-box skeleton-kpi" />
            ) : !zooData?.lot_ica?.length ? (
              <div className="analytics-empty-state">
                <Inbox size={28} />
                <h4>Sin registros de alimentación y pesaje por lote</h4>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Lote</th>
                      <th>Cabezas</th>
                      <th>Peso Promedio</th>
                      <th>Consumo Alimento</th>
                      <th>Ganancia Acumulada</th>
                      <th>ICA (kg alim / kg carne)</th>
                      <th>Costo Alimento</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zooData.lot_ica.map((row) => {
                      const wInfo = lotWeights.find((w) => w.codigo === row.codigo);
                      return (
                        <tr key={row.codigo}>
                          <td className="font-semibold">{row.lote}</td>
                          <td>{wInfo?.cantidad_animales ?? 0} cab</td>
                          <td><strong>{Number(wInfo?.peso_promedio || 0).toFixed(2)} kg</strong></td>
                          <td>{Number(row.consumo_kg || 0).toLocaleString('es-BO')} kg</td>
                          <td style={{ color: '#059669', fontWeight: 600 }}>+{Number(row.ganancia_kg || 0).toLocaleString('es-BO')} kg</td>
                          <td>
                            {row.ica !== null ? (
                              <span className="badge badge-green">{Number(row.ica).toFixed(2)} : 1</span>
                            ) : (
                              <span className="badge badge-gray">Sin datos</span>
                            )}
                          </td>
                          <td>Bs. {Number(row.costo_alimentacion || 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Top 5 Mejores vs Top 5 Rezagados */}
          <div className="analytics-two-col">
            <section className="analytics-section-card">
              <h3 className="analytics-section-title" style={{ marginBottom: '12px', color: '#047857' }}>
                Top 5 Mejores Animales (Mayor GMD)
              </h3>
              {!zooData?.top_animals?.length ? (
                <div className="analytics-empty-state">
                  <p>Sin datos suficientes de GMD.</p>
                </div>
              ) : (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Arete</th>
                      <th>Raza</th>
                      <th>Lote</th>
                      <th>Peso Actual</th>
                      <th>GMD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zooData.top_animals.map((a) => (
                      <tr key={`top-${a.arete}`}>
                        <td><strong>#{a.arete}</strong></td>
                        <td>{a.raza}</td>
                        <td>{a.lote}</td>
                        <td>{Number(a.peso_actual).toFixed(1)} kg</td>
                        <td style={{ color: '#059669', fontWeight: 700 }}>+{Number(a.gmd).toFixed(3)} kg/d</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="analytics-section-card">
              <h3 className="analytics-section-title" style={{ marginBottom: '12px', color: '#c2410c' }}>
                Top 5 Animales Rezagados (Menor GMD)
              </h3>
              {!zooData?.lagging_animals?.length ? (
                <div className="analytics-empty-state">
                  <p>Sin datos suficientes de GMD.</p>
                </div>
              ) : (
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Arete</th>
                      <th>Raza</th>
                      <th>Lote</th>
                      <th>Peso Actual</th>
                      <th>GMD</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zooData.lagging_animals.map((a) => (
                      <tr key={`lag-${a.arete}`}>
                        <td><strong>#{a.arete}</strong></td>
                        <td>{a.raza}</td>
                        <td>{a.lote}</td>
                        <td>{Number(a.peso_actual).toFixed(1)} kg</td>
                        <td style={{ color: '#c2410c', fontWeight: 700 }}>{Number(a.gmd).toFixed(3)} kg/d</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </div>
      )}

      {/* =========================================================
          PESTAÑA 3: SANIDAD Y POTREROS
         ========================================================= */}
      {activeTab === 'health' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Semáforo Apto para Faeno */}
          <section className="analytics-section-card">
            <div className="analytics-section-header">
              <div className="analytics-title-group">
                <div className="analytics-title-icon">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="analytics-section-title">Semáforo Sanitario — Apto para Faeno</h2>
                  <p className="analytics-section-subtitle">
                    Control de animales liberados para comercialización frente a los que cumplen días de retiro
                  </p>
                </div>
              </div>
            </div>

            {loadingHealth ? (
              <div className="skeleton-grid">
                <div className="skeleton-box skeleton-kpi" />
                <div className="skeleton-box skeleton-kpi" />
                <div className="skeleton-box skeleton-kpi" />
              </div>
            ) : !healthData ? (
              <div className="analytics-empty-state">
                <Inbox size={32} />
                <h4>No se pudo cargar el estado sanitario</h4>
              </div>
            ) : (
              <>
                <div className="financial-kpi-grid">
                  <div className="financial-kpi-card kpi-value">
                    <div className="kpi-label-row">
                      <span>Hato Activo Evaluado</span>
                      <Beef size={18} color="#1d4ed8" />
                    </div>
                    <span className="kpi-amount">{healthData.active_animals_count} cabezas</span>
                    <span className="kpi-meta">Total de animales activos en estancia</span>
                  </div>

                  <div className="financial-kpi-card kpi-profit">
                    <div className="kpi-label-row">
                      <span>Aptos para Faeno Hoy</span>
                      <ShieldCheck size={18} color="#047857" />
                    </div>
                    <span className="kpi-amount">{healthData.aptos_count} cabezas</span>
                    <span className="kpi-meta">Sin restricción vigente de medicamentos</span>
                  </div>

                  <div className={`financial-kpi-card ${healthData.en_retiro_count > 0 ? 'kpi-costs' : 'kpi-profit'}`}>
                    <div className="kpi-label-row">
                      <span>En Período de Retiro</span>
                      <AlertTriangle size={18} color={healthData.en_retiro_count > 0 ? '#c2410c' : '#047857'} />
                    </div>
                    <span className="kpi-amount">{healthData.en_retiro_count} cabezas</span>
                    <span className="kpi-meta">Bloqueados temporalmente para faeno</span>
                  </div>
                </div>

                {healthData.withdrawal_animals?.length === 0 ? (
                  <div className="analytics-empty-state">
                    <ShieldCheck size={32} color="#059669" />
                    <h4>Todo el hato está apto para faeno</h4>
                    <p>No existen animales con días de retiro sanitario pendientes al día de hoy.</p>
                  </div>
                ) : (
                  <table className="report-table">
                    <thead>
                      <tr>
                        <th>Arete</th>
                        <th>Lote</th>
                        <th>Producto Aplicado</th>
                        <th>Fecha Tratamiento</th>
                        <th>Fecha Apta Faeno</th>
                        <th>Días Restantes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {healthData.withdrawal_animals.map((w) => (
                        <tr key={w.arete}>
                          <td><strong>#{w.arete}</strong></td>
                          <td>{w.lote}</td>
                          <td>{w.producto}</td>
                          <td>{w.fecha_tratamiento}</td>
                          <td><span className="badge badge-amber">{w.fecha_apta_faeno}</span></td>
                          <td><strong style={{ color: '#c2410c' }}>{w.dias_restantes} días</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </section>

          {/* Ocupación vs Capacidad Geoespacial */}
          <section className="analytics-section-card">
            <div className="analytics-section-header">
              <div className="analytics-title-group">
                <div className="analytics-title-icon">
                  <MapPin size={20} />
                </div>
                <div>
                  <h2 className="analytics-section-title">Ocupación vs. Capacidad Geoespacial</h2>
                  <p className="analytics-section-subtitle">
                    Uso actual de cada potrero frente a la capacidad estimada por hectárea y tasa de carga
                  </p>
                </div>
              </div>
            </div>

            {loadingHealth ? (
              <div className="skeleton-box skeleton-chart" />
            ) : !healthData?.pasture_occupancy?.length ? (
              <div className="analytics-empty-state">
                <Inbox size={32} />
                <h4>Sin lotes activos registrados</h4>
              </div>
            ) : (
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Lote / Potrero</th>
                    <th>Área (ha)</th>
                    <th>Capacidad Estimada</th>
                    <th>Animales Actuales</th>
                    <th style={{ minWidth: '180px' }}>Nivel de Ocupación</th>
                  </tr>
                </thead>
                <tbody>
                  {healthData.pasture_occupancy.map((p) => {
                    const pct = Number(p.ocupacion_pct || 0);
                    const barColor = pct > 100 ? '#dc2626' : pct >= 80 ? '#d97706' : '#059669';
                    return (
                      <tr key={p.codigo}>
                        <td className="font-semibold">
                          <Link to={`/lots/${p.lot_id}`} style={{ color: '#0f172a', textDecoration: 'underline' }}>
                            {p.lote}
                          </Link>{' '}
                          <span style={{ color: '#64748b', fontSize: '0.8rem' }}>({p.codigo})</span>{' '}
                          <span className={`badge badge-${p.estado === 'ACTIVO' ? 'green' : 'gray'}`} style={{ fontSize: '0.72rem' }}>
                            {p.estado}
                          </span>
                        </td>
                        <td>{Number(p.area_hectares) > 0 ? `${Number(p.area_hectares).toFixed(2)} ha` : 'Sin mapa'}</td>
                        <td>{Number(p.cattle_capacity) > 0 ? `${Math.round(Number(p.cattle_capacity))} cab` : '—'}</td>
                        <td><strong>{p.cantidad_animales} cab</strong></td>
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 600 }}>
                            <span style={{ color: barColor }}>{pct.toFixed(1)}%</span>
                            <span style={{ color: '#64748b' }}>
                              {pct > 100 ? 'Sobrecarga' : pct >= 80 ? 'Óptimo alto' : 'Disponible'}
                            </span>
                          </div>
                          <div className="occupancy-bar-track">
                            <div
                              className="occupancy-bar-fill"
                              style={{ width: `${Math.min(pct, 100)}%`, background: barColor }}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        </div>
      )}

      {/* =========================================================
          PESTAÑA 4: DETALLE Y EXPORTACIÓN (EXISTENTE)
         ========================================================= */}
      {activeTab === 'export' && (
        <>
          <div className="reports-filter-card glass-card no-print">
            <div className="filter-group">
              <label><FileText size={16} /> Tipo de Reporte</label>
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value="general">Resumen Ejecutivo General</option>
                <option value="livestock">Inventario de Ganado</option>
                <option value="weighing">Histórico de Pesajes y GMD</option>
                <option value="costs">Costos y Gastos Financieros</option>
                <option value="sanitary">Sanidad y Tratamientos</option>
              </select>
            </div>

            <div className="filter-group">
              <label><Layers size={16} /> Lote / Potrero</label>
              <select value={selectedLot} onChange={(e) => setSelectedLot(e.target.value)}>
                <option value="all">Todos los Lotes</option>
                {lots.map((l) => (
                  <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label><Calendar size={16} /> Fecha Inicio</label>
              <input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
            </div>

            <div className="filter-group">
              <label><Calendar size={16} /> Fecha Fin</label>
              <input type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
            </div>
          </div>

          <div className="report-paper">
            <div className="print-header">
              <h2>AGROCONTROL - INFORME TÉCNICO OPERATIVO</h2>
              <p><strong>Tipo de Reporte:</strong> {reportType.toUpperCase()} | <strong>Fecha de emisión:</strong> {new Date().toLocaleDateString('es-BO')}</p>
              <hr />
            </div>

            {reportType === 'general' && (
              <div className="report-section">
                <h3>1. Resumen Ejecutivo del Confinamiento</h3>
                <div className="report-summary-grid">
                  <div className="summary-box">
                    <Beef className="box-icon" />
                    <div>
                      <span className="box-title">Total Animales</span>
                      <span className="box-value">{filteredAnimals.length}</span>
                    </div>
                  </div>
                  <div className="summary-box">
                    <Layers className="box-icon" />
                    <div>
                      <span className="box-title">Lotes Registrados</span>
                      <span className="box-value">{lots.length}</span>
                    </div>
                  </div>
                  <div className="summary-box">
                    <Scale className="box-icon" />
                    <div>
                      <span className="box-title">Pesajes Registrados</span>
                      <span className="box-value">{filteredWeighings.length}</span>
                    </div>
                  </div>
                  <div className="summary-box">
                    <DollarSign className="box-icon" />
                    <div>
                      <span className="box-title">Costo Acumulado</span>
                      <span className="box-value">
                        Bs. {filteredCosts.reduce((acc, c) => acc + parseFloat(c.monto || 0), 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <h4 style={{ marginTop: '24px', marginBottom: '12px' }}>Detalle de Lotes Registrados</h4>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Nombre Lote</th>
                      <th>Corral</th>
                      <th>Fecha Inicio</th>
                      <th>Animales</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lots.map((l) => (
                      <tr key={l.id}>
                        <td><strong>{l.codigo}</strong></td>
                        <td className="font-semibold">{l.nombre}</td>
                        <td>{l.corral || '—'}</td>
                        <td>{l.fecha_inicio || '—'}</td>
                        <td><strong>{l.cantidad_animales ?? 0} cab</strong></td>
                        <td><span className={`badge badge-${l.estado === 'ACTIVO' ? 'green' : 'gray'}`}>{l.estado}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'livestock' && (
              <div className="report-section">
                <h3>Inventario de Ganado ({filteredAnimals.length} Cabezas)</h3>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Arete</th>
                      <th>Raza</th>
                      <th>Estado</th>
                      <th>Peso Entrada</th>
                      <th>Peso Actual</th>
                      <th>Lote Asignado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAnimals.map((a) => {
                      const lotName = a.lote_detalle ? `${a.lote_detalle.nombre} (${a.lote_detalle.codigo})` : (a.lote?.nombre || a.lote_nombre || 'Sin Lote');
                      const isAlive = a.estado === 'ACTIVO' || a.status === 'ALIVE';
                      const isSold = a.estado === 'VENDIDO' || a.status === 'SOLD';
                      return (
                        <tr key={a.id}>
                          <td><strong>#{a.arete || a.numero_arete}</strong></td>
                          <td>{a.raza || '--'}</td>
                          <td>
                            <span className={`badge badge-${isAlive ? 'green' : isSold ? 'blue' : 'red'}`}>
                              {a.estado || a.status}
                            </span>
                          </td>
                          <td>{a.peso_entrada || a.peso_inicial || 0} kg</td>
                          <td><strong>{a.peso_actual || a.ultimo_peso || a.peso_entrada || 0} kg</strong></td>
                          <td>{lotName}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'weighing' && (
              <div className="report-section">
                <h3>Histórico de Pesajes ({filteredWeighings.length} Registros)</h3>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Arete Animal</th>
                      <th>Peso Anter.</th>
                      <th>Peso Actual</th>
                      <th>Ganancia</th>
                      <th>GMD (kg/día)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWeighings.map((w) => (
                      <tr key={w.id}>
                        <td>{w.fecha}</td>
                        <td><strong>#{w.animal_arete || w.animal}</strong></td>
                        <td>{w.peso_anterior ? `${w.peso_anterior} kg` : '--'}</td>
                        <td><strong>{w.peso_actual} kg</strong></td>
                        <td style={{ color: 'var(--color-primary)' }}>
                          {(w.ganancia_peso !== null && w.ganancia_peso !== undefined) ? `+${w.ganancia_peso} kg` : (w.ganancia ? `+${w.ganancia} kg` : '--')}
                        </td>
                        <td><strong>{w.gmd ? `+${w.gmd} kg/d` : '--'}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'costs' && (
              <div className="report-section">
                <h3>Reporte Financiero de Costos y Gastos</h3>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Categoría</th>
                      <th>Concepto / Descripción</th>
                      <th>Asociado A</th>
                      <th>Monto (Bs)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCosts.map((c) => {
                      const asociacion = c.lote_codigo
                        ? `Lote: ${c.lote_codigo}`
                        : c.animal_arete
                        ? `Animal: #${c.animal_arete}`
                        : 'Gasto General';

                      return (
                        <tr key={c.id}>
                          <td>{c.fecha}</td>
                          <td className="font-semibold">{c.categoria_nombre || 'General'}</td>
                          <td>{c.descripcion || c.concepto || '—'}</td>
                          <td><span className="code-chip">{asociacion}</span></td>
                          <td className="font-semibold" style={{ color: 'var(--color-danger, #b91c1c)' }}>
                            Bs. {parseFloat(c.monto).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {reportType === 'sanitary' && (
              <div className="report-section">
                <h3>Reporte Sanitario y Tratamientos</h3>
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Animal</th>
                      <th>Diagnóstico</th>
                      <th>Medicamento / Producto</th>
                      <th>Dosis</th>
                      <th>Apto para Faeno</th>
                      <th>Costo (Bs)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTreatments.map((t) => (
                      <tr key={t.id}>
                        <td>{t.fecha || t.fecha_aplicacion}</td>
                        <td><strong>#{t.animal_arete || t.animal}</strong></td>
                        <td className="font-semibold">{t.diagnostico || '—'}</td>
                        <td>{t.producto_nombre || 'N/A'}</td>
                        <td>{t.dosis}</td>
                        <td>
                          {t.fecha_apta_faeno ? (
                            <span className="badge badge-amber">{t.fecha_apta_faeno}</span>
                          ) : (
                            <span className="badge badge-green">Apto</span>
                          )}
                        </td>
                        <td className="font-semibold">Bs. {t.costo_tratamiento || 0}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
