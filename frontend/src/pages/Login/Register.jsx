import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import login1 from '../../assets/login-1.jpg';
import login2 from '../../assets/login-2.jpg';
import login3 from '../../assets/login-3.jpg';
import './Login.css';

const CAROUSEL_SLIDES = [
  {
    src: login1,
    alt: 'Ganado Nelore en confinamiento moderno en Santa Cruz, Bolivia',
    tag: 'Crea tu Finca Digital',
  },
  {
    src: login2,
    alt: 'Pesaje y manejo de ganado bovino en corral tecnológico',
    tag: 'Control de Pesajes y GMD',
  },
  {
    src: login3,
    alt: 'Ganado bovino en pasturas tropicales de Bolivia',
    tag: 'Datos 100% Privados de tu Estancia',
  },
];

export default function Register() {
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    nombre_finca: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden. Verifica e intenta de nuevo.');
      return;
    }

    setLoading(true);
    try {
      await register({
        nombre: formData.nombre,
        email: formData.email,
        nombre_finca: formData.nombre_finca,
        password: formData.password,
      });
      navigate('/dashboard');
    } catch (err) {
      const apiMsg = err.response?.data?.error;
      setError(apiMsg || 'No se pudo crear tu cuenta. Intenta con otro correo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white">
      {/* ── COLUMNA IZQUIERDA: FORMULARIO DE REGISTRO ── */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex items-center justify-center p-4 sm:p-8 lg:p-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-4xl">
              🐂
            </div>
            <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 tracking-tight mb-1">
              Comenzar Gratis
            </h1>
            <p className="text-sm text-slate-500 font-sans m-0">
              Registra tu finca y gestiona tu ganado en minutos
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="form-group">
              <label htmlFor="nombre" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Nombre completo *
              </label>
              <input
                id="nombre"
                name="nombre"
                type="text"
                placeholder="Ej. Roberto Justiniano"
                value={formData.nombre}
                onChange={handleChange}
                required
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Correo electrónico *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="roberto@estancia.bo"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="form-group">
              <label htmlFor="nombre_finca" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Nombre de la Finca / Confinamiento *
              </label>
              <input
                id="nombre_finca"
                name="nombre_finca"
                type="text"
                placeholder="Ej. Estancia El Palmar"
                value={formData.nombre_finca}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="form-group">
                <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Contraseña *
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Mín. 6 caracteres"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Confirmar *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Repetir contraseña"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {error && <div className="login-error">{error}</div>}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
              disabled={loading}
            >
              {loading ? <span className="btn-spinner" /> : ''}
              {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
            </button>
          </form>

          <div className="mt-5 text-center space-y-2">
            <p className="text-xs text-slate-500 m-0">
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="text-emerald-600 font-semibold hover:underline">
                Iniciar Sesión
              </Link>
            </p>
            <Link
              to="/"
              className="text-xs font-medium text-slate-400 hover:text-emerald-600 transition-colors inline-flex items-center justify-center gap-1"
            >
              <span>←</span> Volver a inicio
            </Link>
          </div>
        </div>
      </div>

      {/* ── COLUMNA DERECHA: CARRUSEL VISUAL (Oculto en móvil/tablet, 50% en escritorio) ── */}
      <div className="hidden lg:flex lg:w-1/2 lg:min-h-screen relative bg-slate-900 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentSlide}
            src={CAROUSEL_SLIDES[currentSlide].src}
            alt={CAROUSEL_SLIDES[currentSlide].alt}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>

        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/30" />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold uppercase tracking-wider w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {CAROUSEL_SLIDES[currentSlide].tag}
          </div>

          <div className="max-w-xl space-y-5">
            <h2 className="font-sans text-3xl xl:text-4xl font-bold text-white leading-tight tracking-tight drop-shadow-sm">
              Digitaliza tu estancia hoy y toma decisiones basadas en datos reales.
            </h2>
            <p className="text-slate-200 text-base leading-relaxed">
              Cada finca cuenta con su espacio privado para administrar lotes, pesajes, sanidad y costos.
            </p>

            <div className="flex items-center gap-2 pt-2">
              {CAROUSEL_SLIDES.map((slide, idx) => (
                <button
                  key={slide.tag}
                  type="button"
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Ver imagen ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === currentSlide ? 'w-8 bg-emerald-400' : 'w-3 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
