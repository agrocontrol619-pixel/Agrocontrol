import { Check, ArrowRight, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PricingPlans() {
  const plans = [
    {
      name: "Plan Gratuito",
      tagline: "Para pequeños productores y pruebas iniciales",
      price: "Bs. 0",
      period: "para siempre",
      featured: false,
      buttonText: "Comenzar Gratis",
      buttonClass: "btn-outline-emerald",
      features: [
        "Hasta 50 animales activos",
        "1 Lote / Potrero",
        "Cálculo de GMD y Pesajes",
        "Alertas de Retiro Veterinario básicas",
        "1 Usuario Administrador",
        "Soporte por email"
      ]
    },
    {
      name: "Plan Profesional",
      tagline: "El más popular para confinamientos medianos",
      price: "Bs. 280",
      period: "/ mes",
      featured: true,
      popularTag: "RECOMENDADO",
      buttonText: "Probar 14 Días Gratis",
      buttonClass: "btn-emerald shadow-emerald",
      features: [
        "Hasta 500 animales activos",
        "Lotes e inventarios ilimitados",
        "Cálculo automático de GMD y Conversión",
        "Formulación de dietas y consumo ración",
        "Alertas sanitarias de retiro avanzadas",
        "Control de Costos por categoría",
        "Reportes exportables PDF y CSV",
        "Hasta 5 usuarios (Capataz, Veterinario)",
        "Acceso a Ranking de Precios de Carne"
      ]
    },
    {
      name: "Plan Empresarial",
      tagline: "Para grandes operaciones y feedlots corporativos",
      price: "Bs. 650",
      period: "/ mes",
      featured: false,
      buttonText: "Contactar Ventas",
      buttonClass: "btn-outline-emerald",
      features: [
        "Animales ilimitados",
        "Múltiples propiedades / estancias",
        "Todas las funciones del Plan Pro",
        "Usuarios y roles ilimitados",
        "API personalizada de integración",
        "Capacitación presencial / virtual",
        "Soporte prioritario 24/7 vía WhatsApp"
      ]
    }
  ];

  return (
    <section className="pricing-section" id="precios">
      <div className="landing-container">
        <div className="section-header center">
          <span className="section-subtitle">INVERSIÓN TRANSPARENTE</span>
          <h2 className="section-title">Planes diseñados para crecer con tu <span className="text-gradient-emerald">confinamiento</span></h2>
          <p className="section-description">
            Sin contratos forzosos. Cancela o cambia de plan en cualquier momento.
          </p>
        </div>

        <div className="pricing-grid">
          {plans.map((p, idx) => (
            <div key={idx} className={`pricing-card glass-card ${p.featured ? 'featured-card' : ''}`}>
              {p.featured && (
                <div className="popular-ribbon">
                  <Zap size={14} /> {p.popularTag}
                </div>
              )}

              <div className="plan-header">
                <h3 className="plan-name">{p.name}</h3>
                <p className="plan-tagline">{p.tagline}</p>
                <div className="plan-price-group">
                  <span className="plan-price">{p.price}</span>
                  <span className="plan-period">{p.period}</span>
                </div>
              </div>

              <ul className="plan-features-list">
                {p.features.map((feat, i) => (
                  <li key={i}>
                    <Check size={16} className="feature-icon" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="plan-action">
                <Link to="/dashboard" className={`btn full-width ${p.buttonClass}`}>
                  {p.buttonText} <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
