import { CheckCircle2, ShieldCheck, Cpu, Smartphone, BarChart2 } from 'lucide-react';

export default function WhyUs() {
  const benefits = [
    {
      title: "Cálculos automáticos en segundos",
      desc: "GMD (Ganancia Media Diaria) y periodos de retiro sanitario calculados al instante sin fórmulas manuales en Excel.",
      icon: <Cpu className="text-emerald" size={22} />
    },
    {
      title: "Trazabilidad 100% garantizada",
      desc: "Histórico completo por cada animal desde su ingreso en corral hasta la venta o entrega en matadero.",
      icon: <ShieldCheck className="text-blue" size={22} />
    },
    {
      title: "Acceso móvil en el corral",
      desc: "Diseñado para operar en smartphones y tablets directamente en la balanza o manga de trabajo.",
      icon: <Smartphone className="text-purple" size={22} />
    },
    {
      title: "Reportes listos para Bancos y Socios",
      desc: "Exporta balances de producción, dietas y finanzas en PDF y CSV profesionalmente maquetados.",
      icon: <BarChart2 className="text-amber" size={22} />
    }
  ];

  return (
    <section className="why-us-section" id="por-que-elegirnos">
      <div className="landing-container why-us-grid">
        {/* Left Column: Benefits Content */}
        <div className="why-us-content">
          <span className="section-subtitle">VENTAJAS COMPETITIVAS</span>
          <h2 className="section-title">
            ¿Por qué los ganaderos eligen <span className="text-gradient-emerald">AgroControl</span>?
          </h2>
          <p className="section-description">
            Transforma la intuición en datos precisos. Elimina errores en la compra de insumos y maximiza el rendimiento por kilo de carne producido.
          </p>

          <div className="benefits-list">
            {benefits.map((b, idx) => (
              <div key={idx} className="benefit-item">
                <div className="benefit-icon-box">
                  {b.icon}
                </div>
                <div>
                  <h4 className="benefit-title">{b.title}</h4>
                  <p className="benefit-desc">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Visual Feature Card */}
        <div className="why-us-visual">
          <div className="why-card-stack glass-card">
            <div className="stack-badge">
              <CheckCircle2 size={16} className="text-emerald" /> Eficiencia Comprobada
            </div>

            <div className="why-stat-box">
              <span className="why-stat-num">+1.38 kg</span>
              <span className="why-stat-lbl">GMD promedio lograda en planteles de engorde asistidos por AgroControl</span>
            </div>

            <div className="why-quote-box">
              <p>“Antes perdíamos días intentando consolidar pesajes en planillas de papel. Ahora desde el celular en el corral sabemos qué lote está ganando más peso y cuál requiere ajustar la ración.”</p>
              <div className="quote-author">
                <strong>Ing. Roberto Mercado</strong>
                <span>Administrador de Confinamiento — Montero, Santa Cruz</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
