import { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: "¿Necesito instalar algún programa en mi computadora o celular?",
      a: "No. AgroControl es un software 100% basado en la nube. Puedes acceder desde cualquier navegador web (Chrome, Safari, Edge) en tu computadora, tablet o teléfono celular sin instalar nada."
    },
    {
      q: "¿Cómo funciona el cálculo automático de la GMD y días de retiro?",
      a: "Al ingresar un nuevo pesaje, el sistema compara automáticamente la diferencia con el peso anterior y los días transcurridos para obtener la Ganancia Media Diaria (kg/día). Igualmente, al registrar un fármaco veterinario, se suma el periodo de resguardo para calcular la fecha exacta en que el animal estará apto para el faeno."
    },
    {
      q: "¿Puedo exportar mis datos a Excel o PDF para presentarlos en el banco?",
      a: "Sí. Todos los reportes (censo de ganado, histórico de pesajes, raciones de alimento y balance de costos) se pueden descargar en formato CSV (compatible con Excel) o en PDF técnico profesional listo para imprimir."
    },
    {
      q: "¿Cómo se garantizan la seguridad y respaldo de mis datos ganaderos?",
      a: "Utilizamos encriptación de grado bancario y respaldos automáticos diarios. Tus datos de producción y costos son estrictamente privados y están respaldados en servidores seguros."
    },
    {
      q: "¿Cuánto tiempo toma configurar el sistema para mi confinamiento?",
      a: "Menos de 10 minutos. Solo debes registrar el nombre de tus lotes y cargar tus primeros animales con su arete y peso de ingreso. Si tienes un listado en Excel, nuestro equipo te ayuda a importarlo gratis."
    }
  ];

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="faq-section" id="faq">
      <div className="landing-container">
        <div className="section-header center">
          <span className="section-subtitle">PREGUNTAS FRECUENTES</span>
          <h2 className="section-title">¿Tienes dudas sobre <span className="text-gradient-emerald">AgroControl</span>?</h2>
          <p className="section-description">
            Respondemos las inquietudes más comunes de los productores ganaderos.
          </p>
        </div>

        <div className="faq-accordion">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className={`faq-item glass-card ${openIndex === idx ? 'open' : ''}`}
            >
              <button
                className="faq-question-btn"
                onClick={() => toggleAccordion(idx)}
                aria-expanded={openIndex === idx}
              >
                <div className="question-title-group">
                  <HelpCircle size={20} className="faq-icon text-emerald" />
                  <span>{faq.q}</span>
                </div>
                <ChevronDown
                  size={20}
                  className={`chevron-icon ${openIndex === idx ? 'rotate' : ''}`}
                />
              </button>

              {openIndex === idx && (
                <div className="faq-answer-content">
                  <p>{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
