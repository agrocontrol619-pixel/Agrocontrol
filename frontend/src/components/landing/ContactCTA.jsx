import { useState } from 'react';
import { Send, PhoneCall, MessageSquare, CheckCircle, ArrowRight, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ContactCTA() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    telefono: '',
    propiedad: '',
    mensaje: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ nombre: '', email: '', telefono: '', propiedad: '', mensaje: '' });
    }, 4000);
  };

  const whatsappMessage = encodeURIComponent("Hola equipo de AgroControl, me interesa solicitar una demostración para mi confinamiento ganadero.");
  const whatsappUrl = `https://wa.me/59170000000?text=${whatsappMessage}`;

  return (
    <section className="contact-cta-section" id="contacto">
      <div className="landing-container">
        {/* Banner CTA Final */}
        <div className="final-cta-card glass-card-emerald">
          <div className="cta-content">
            <h2>Empieza a engordar con <span className="underline-amber">datos</span>, no con intuición</h2>
            <p>Únete a los ganaderos que optimizan sus dietas, pesajes y rentabilidad por kilo ganado.</p>
            <div className="cta-buttons">
              <Link to="/dashboard" className="btn btn-hero-amber shadow-amber">
                Comenzar Gratis Ahora <ArrowRight size={18} />
              </Link>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <MessageSquare size={18} /> Contactar por WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form + Info Grid */}
        <div className="contact-form-grid">
          {/* Left Info Column */}
          <div className="contact-info-card glass-card">
            <h3>¿Tienes preguntas o deseas una demostración guiada?</h3>
            <p>Nuestro equipo de asesores en Santa Cruz, Beni y Cochabamba está listo para asistirte en la implementación.</p>

            <div className="info-items-list">
              <div className="info-item">
                <div className="icon-box bg-emerald-light">
                  <PhoneCall size={20} className="text-emerald" />
                </div>
                <div>
                  <strong>Atención Directa & WhatsApp</strong>
                  <span>+591 700 00000 (Santa Cruz — Bolivia)</span>
                </div>
              </div>

              <div className="info-item">
                <div className="icon-box bg-blue-light">
                  <MessageSquare size={20} className="text-blue" />
                </div>
                <div>
                  <strong>Soporte Técnico</strong>
                  <span>soporte@agrocontrol.bo</span>
                </div>
              </div>

              <div className="info-item">
                <div className="icon-box bg-purple-light">
                  <Shield size={20} className="text-purple" />
                </div>
                <div>
                  <strong>Privacidad Garantizada</strong>
                  <span>Tus datos de producción nunca se comparten con terceros.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="contact-form-card glass-card">
            <h3>Envíanos un Mensaje</h3>
            
            {submitted ? (
              <div className="form-success-message">
                <CheckCircle size={40} className="text-emerald" />
                <h4>¡Mensaje enviado con éxito!</h4>
                <p>Un especialista en confinamiento ganadero te contactará a la brevedad.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="landing-contact-form">
                <div className="form-row-2">
                  <div className="form-group-landing">
                    <label>Nombre Completo *</label>
                    <input
                      type="text"
                      placeholder="Ej: Juan Carlos Rivera"
                      value={formData.nombre}
                      onChange={e => setFormData({ ...formData, nombre: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group-landing">
                    <label>Correo Electrónico *</label>
                    <input
                      type="email"
                      placeholder="juan@ganaderia.bo"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group-landing">
                    <label>Teléfono / WhatsApp *</label>
                    <input
                      type="tel"
                      placeholder="+591 70000000"
                      value={formData.telefono}
                      onChange={e => setFormData({ ...formData, telefono: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group-landing">
                    <label>Nombre de la Estancia / Confinamiento</label>
                    <input
                      type="text"
                      placeholder="Ej: El Palmar (500 cabezas)"
                      value={formData.propiedad}
                      onChange={e => setFormData({ ...formData, propiedad: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group-landing">
                  <label>Mensaje o Consulta</label>
                  <textarea
                    rows={4}
                    placeholder="Cuéntanos sobre tu confinamiento o dudas del sistema..."
                    value={formData.mensaje}
                    onChange={e => setFormData({ ...formData, mensaje: e.target.value })}
                  ></textarea>
                </div>

                <button type="submit" className="btn btn-emerald full-width">
                  <Send size={16} /> Enviar Mensaje
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
