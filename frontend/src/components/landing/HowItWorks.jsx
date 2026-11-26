import { Layers, Scale, BarChart3, Award } from 'lucide-react';
import CattleLottie from './CattleLottie';

export default function HowItWorks() {
  const steps = [
    {
      num: "01",
      icon: <Layers size={26} />,
      title: "Registra Lotes y Animales",
      desc: "Crea tus potreros/lotes e ingresa el inventario de ganado con su arete, peso inicial y raza."
    },
    {
      num: "02",
      icon: <Scale size={26} />,
      title: "Carga Pesajes y Dietas",
      desc: "Captura los datos de pesaje y ración diaria directamente en el corral desde tu smartphone o tablet."
    },
    {
      num: "03",
      icon: <BarChart3 size={26} />,
      title: "Monitorea la GMD en Tiempo Real",
      desc: "El sistema calcula automáticamente la ganancia diaria por animal y detecta desviaciones."
    },
    {
      num: "04",
      icon: <Award size={26} />,
      title: "Toma Decisiones Rentables",
      desc: "Ajusta nutrición, programa fechas de venta y maximiza el margen económico por kilo ganado."
    }
  ];

  return (
    <section className="how-it-works-section" id="como-funciona">
      <div className="landing-container">
        <div className="section-header center">
          {/* Cattle Lottie Animation Badge */}
          <div className="flex justify-center mb-4">
            <CattleLottie size={120} />
          </div>
          <span className="section-subtitle">PROCESO SIMPLE</span>
          <h2 className="section-title">¿Cómo funciona <span className="text-gradient-emerald">AgroControl</span>?</h2>
          <p className="section-description">
            Implementación inmediata en 4 sencillos pasos sin complicaciones técnicas.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((s, idx) => (
            <div key={idx} className="step-card glass-card">
              <span className="step-number">{s.num}</span>
              <div className="step-icon-circle">
                {s.icon}
              </div>
              <h3 className="step-title">{s.title}</h3>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
