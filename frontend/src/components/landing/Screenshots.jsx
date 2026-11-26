import { useState } from 'react';
import { LayoutDashboard, Scale, FileText, AlertTriangle } from 'lucide-react';

export default function Screenshots() {
  const [activeTab, setActiveTab] = useState(0);

  const tabs = [
    {
      id: 0,
      title: "Dashboard Ejecutivo",
      icon: <LayoutDashboard size={18} />,
      subtitle: "Vista consolidada en tiempo real de todo el confinamiento",
      preview: {
        badge: "KPIs & Analítica",
        stats: [
          { val: "450", lbl: "Animales Activos" },
          { val: "1.42 kg/d", lbl: "GMD Promedio" },
          { val: "Bs. 142,500", lbl: "Costo Acumulado" }
        ],
        type: "dashboard"
      }
    },
    {
      id: 1,
      title: "Control de Pesajes",
      icon: <Scale size={18} />,
      subtitle: "Registro de peso actual y cálculo automático de ganancia",
      preview: {
        badge: "Evolución de Pesos",
        stats: [
          { val: "+42.5 kg", lbl: "Ganancia Último Pesaje" },
          { val: "1.55 kg/d", lbl: "Meta GMD Cumplida" }
        ],
        type: "weighing"
      }
    },
    {
      id: 2,
      title: "Alertas Veterinarias",
      icon: <AlertTriangle size={18} />,
      subtitle: "Periodo de retiro y fecha apta para faeno garantizada",
      preview: {
        badge: "Sanidad & Retiro",
        stats: [
          { val: "2 Animales", lbl: "En Periodo de Retiro" },
          { val: "18-Sep-2026", lbl: "Próxima Fecha Apta" }
        ],
        type: "sanitary"
      }
    },
    {
      id: 3,
      title: "Reportes Exportables",
      icon: <FileText size={18} />,
      subtitle: "Balances técnicos y financieros en PDF y CSV",
      preview: {
        badge: "Exportación PDF / CSV",
        stats: [
          { val: "PDF / CSV", lbl: "Formatos Disponibles" },
          { val: "100%", lbl: "Apto para Bancos" }
        ],
        type: "reports"
      }
    }
  ];

  const currentTab = tabs[activeTab];

  return (
    <section className="screenshots-section" id="capturas">
      <div className="landing-container">
        <div className="section-header center">
          <span className="section-subtitle">INTERFAZ MODERNA</span>
          <h2 className="section-title">Diseñado para la <span className="text-gradient-emerald">simplicidad operativa</span></h2>
          <p className="section-description">
            Una plataforma intuitiva que responde a la velocidad del trabajo en el campo.
          </p>
        </div>

        {/* Tabs Bar */}
        <div className="screenshots-tabs-bar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.title}</span>
            </button>
          ))}
        </div>

        {/* Active Tab Preview Frame */}
        <div className="screenshot-display-card glass-card">
          <div className="display-header">
            <span className="display-badge">{currentTab.preview.badge}</span>
            <h4>{currentTab.subtitle}</h4>
          </div>

          <div className="display-content-mockup">
            <div className="mockup-stats-strip">
              {currentTab.preview.stats.map((s, idx) => (
                <div key={idx} className="strip-item">
                  <span className="strip-val">{s.val}</span>
                  <span className="strip-lbl">{s.lbl}</span>
                </div>
              ))}
            </div>

            <div className="mockup-ui-graphics">
              <div className="graphic-bar-chart">
                <div className="g-bar b-emerald" style={{ height: '70%' }}><span>Lote 1</span></div>
                <div className="g-bar b-blue" style={{ height: '85%' }}><span>Lote 2</span></div>
                <div className="g-bar b-purple" style={{ height: '60%' }}><span>Lote 3</span></div>
                <div className="g-bar b-amber" style={{ height: '90%' }}><span>Lote 4</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
