import { useState, useEffect } from 'react';
import {
  FileText, Download, Printer, Filter, Calendar, RefreshCw,
  Layers, Beef, Scale, DollarSign, Stethoscope, CheckCircle2
} from 'lucide-react';
import api from '../../services/api';
import './Reports.css';

export default function Reports() {
  const [reportType, setReportType] = useState('general');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');
  const [selectedLot, setSelectedLot] = useState('all');
  
  const [loading, setLoading] = useState(true);
  const [lots, setLots] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [weighings, setWeighings] = useState([]);
  const [treatments, setTreatments] = useState([]);
  const [costs, setCosts] = useState([]);

  useEffect(() => {
    fetchReportData();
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

  // Filtrado de Animales
  const filteredAnimals = animals.filter(a => {
    const lotId = a.lote?.id || a.lote;
    if (selectedLot !== 'all' && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  // Filtrado de Pesajes
  const filteredWeighings = weighings.filter(w => {
    if (dateStart && w.fecha < dateStart) return false;
    if (dateEnd && w.fecha > dateEnd) return false;
    const lotId = w.lote_id || w.animal?.lote;
    if (selectedLot !== 'all' && lotId && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  // Filtrado de Costos
  const filteredCosts = costs.filter(c => {
    if (dateStart && c.fecha < dateStart) return false;
    if (dateEnd && c.fecha > dateEnd) return false;
    const lotId = c.lote?.id || c.lote;
    if (selectedLot !== 'all' && lotId && String(lotId) !== String(selectedLot)) return false;
    return true;
  });

  // Filtrado de Tratamientos Sanitarios
  const filteredTreatments = treatments.filter(t => {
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
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (reportType === 'general' || reportType === 'livestock') {
      csvContent += "Arete,Raza,Estado,Peso Entrada (kg),Peso Actual (kg),Lote\n";
      filteredAnimals.forEach(a => {
        const lotName = a.lote_detalle?.nombre || a.lote?.nombre || a.lote_nombre || 'Sin Lote';
        csvContent += `"${a.arete || a.numero_arete}","${a.raza}","${a.estado || a.status}","${a.peso_entrada || a.peso_inicial || 0}","${a.peso_actual || a.ultimo_peso || a.peso_entrada || 0}","${lotName}"\n`;
      });
    } else if (reportType === 'weighing') {
      csvContent += "Fecha,Animal (Arete),Peso Anterior (kg),Peso Actual (kg),Ganancia (kg),GMD (kg/dia)\n";
      filteredWeighings.forEach(w => {
        csvContent += `"${w.fecha}","${w.animal_arete || w.animal}","${w.peso_anterior || ''}","${w.peso_actual}","${w.ganancia_peso || w.ganancia || ''}","${w.gmd || ''}"\n`;
      });
    } else if (reportType === 'costs') {
      csvContent += "Fecha,Categoria,Descripcion,Monto (Bs),Asociado A\n";
      filteredCosts.forEach(c => {
        const asociacion = c.lote_codigo ? `Lote ${c.lote_codigo}` : c.animal_arete ? `Animal #${c.animal_arete}` : 'Gasto General';
        csvContent += `"${c.fecha}","${c.categoria_nombre || 'General'}","${c.descripcion || c.concepto || ''}","${c.monto}","${asociacion}"\n`;
      });
    } else if (reportType === 'sanitary') {
      csvContent += "Fecha,Animal,Diagnostico,Producto,Dosis,Apto Faeno,Costo (Bs)\n";
      filteredTreatments.forEach(t => {
        csvContent += `"${t.fecha || t.fecha_aplicacion}","${t.animal_arete || t.animal}","${t.diagnostico || ''}","${t.producto_nombre || 'N/A'}","${t.dosis}","${t.fecha_apta_faeno || 'Apto'}","${t.costo_tratamiento || 0}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reporte_${reportType}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="reports-container">
      {/* Header */}
      <div className="reports-header no-print">
        <div>
          <h1 className="page-title">Reportes y Exportación</h1>
          <p className="page-subtitle">Generación de informes consolidados del sistema ganadero</p>
        </div>
        <div className="reports-actions">
          <button className="btn btn-outline" onClick={fetchReportData} disabled={loading}>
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

      {/* Panel de Filtros */}
      <div className="reports-filter-card glass-card no-print">
        <div className="filter-group">
          <label><FileText size={16} /> Tipo de Reporte</label>
          <select value={reportType} onChange={e => setReportType(e.target.value)}>
            <option value="general">Resumen Ejecutivo General</option>
            <option value="livestock">Inventario de Ganado</option>
            <option value="weighing">Histórico de Pesajes y GMD</option>
            <option value="costs">Costos y Gastos Financieros</option>
            <option value="sanitary">Sanidad y Tratamientos</option>
          </select>
        </div>

        <div className="filter-group">
          <label><Layers size={16} /> Lote / Potrero</label>
          <select value={selectedLot} onChange={e => setSelectedLot(e.target.value)}>
            <option value="all">Todos los Lotes</option>
            {lots.map(l => (
              <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label><Calendar size={16} /> Fecha Inicio</label>
          <input type="date" value={dateStart} onChange={e => setDateStart(e.target.value)} />
        </div>

        <div className="filter-group">
          <label><Calendar size={16} /> Fecha Fin</label>
          <input type="date" value={dateEnd} onChange={e => setDateEnd(e.target.value)} />
        </div>
      </div>

      {/* Vista previa / Reporte Imprimible */}
      <div className="report-paper">
        <div className="print-header">
          <h2>AGROCONTROL - INFORME TÉCNICO OPERATIVO</h2>
          <p><strong>Tipo de Reporte:</strong> {reportType.toUpperCase()} | <strong>Fecha de emisión:</strong> {new Date().toLocaleDateString('es-BO')}</p>
          <hr />
        </div>

        {/* 1. RESUMEN GENERAL */}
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
                {lots.map(l => (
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

        {/* 2. INVENTARIO DE GANADO */}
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
                {filteredAnimals.map(a => {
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

        {/* 3. HISTÓRICO DE PESAJES */}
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
                {filteredWeighings.map(w => (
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

        {/* 4. COSTOS Y GASTOS */}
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
                {filteredCosts.map(c => {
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

        {/* 5. SANIDAD Y TRATAMIENTOS */}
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
                {filteredTreatments.map(t => (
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
    </div>
  );
}
