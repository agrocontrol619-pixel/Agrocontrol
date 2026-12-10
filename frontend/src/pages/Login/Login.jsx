import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import SubmitButton from '../../components/SubmitButton';
import login1 from '../../assets/login-1.jpg';
import login2 from '../../assets/login-2.jpg';
import login3 from '../../assets/login-3.jpg';
import './Login.css';

const CAROUSEL_SLIDES = [
  {
    src: login1,
    alt: 'Ganado Nelore en confinamiento moderno en Santa Cruz, Bolivia',
    tag: 'Control de Confinamiento',
  },
  {
    src: login2,
    alt: 'Pesaje y manejo de ganado bovino en corral tecnológico',
    tag: 'Pesajes y GMD en Tiempo Real',
  },
  {
    src: login3,
    alt: 'Ganado bovino en pasturas tropicales de Bolivia',
    tag: 'Bolsa Ganadera Bolivia',
  },
];

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Carrusel automático cada 5 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % CAROUSEL_SLIDES.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(username, password);
      const roleStr = String(res?.data?.user?.role || '').trim().toUpperCase();
      if (roleStr === 'COMERCIALIZADOR' || roleStr === 'COMERCIAL') {
        navigate('/dashboard-comercial');
      } else if (roleStr === 'VETERINARIO') {
        navigate('/dashboard-veterinario');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Usuario o contraseña incorrectos. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-white">
      {/* ── COLUMNA IZQUIERDA: FORMULARIO (100% móvil, 50% escritorio) ── */}
      <div className="w-full lg:w-1/2 min-h-screen bg-white flex items-center justify-center p-4 sm:p-8 lg:p-10">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-9 shadow-sm">
          {/* Logo ampliado y encabezado */}
          <div className="text-center mb-6 sm:mb-7">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-4xl">
              🐂
            </div>
            <h1 className="text-2xl sm:text-3xl font-sans font-bold text-slate-900 tracking-tight mb-1">
              AgroControl
            </h1>
            <p className="text-sm text-slate-500 font-sans m-0">
              Sistema de Gestión de Engorde Bovino
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Accesos rápidos de prueba por rol (4 roles) */}
            <div>
              <span className="block text-[11px] font-bold text-emerald-700 uppercase tracking-wider mb-2">
                ⚡ Ingreso Rápido por Rol (Clic para rellenar):
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => { setUsername('admin'); setPassword('admin123'); }}
                  className="py-2 px-2 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-slate-900 cursor-pointer text-center transition-colors"
                >
                  👑 Admin
                  <span className="block text-[10px] font-normal text-slate-500">admin / admin123</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setUsername('ganadero'); setPassword('ganadero123'); }}
                  className="py-2 px-2 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-slate-900 cursor-pointer text-center transition-colors"
                >
                  🏡 Ganadero
                  <span className="block text-[10px] font-normal text-slate-500">ganadero / ganadero123</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setUsername('veterinario'); setPassword('vet123'); }}
                  className="py-2 px-2 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-slate-900 cursor-pointer text-center transition-colors"
                >
                  🩺 Veterinario
                  <span className="block text-[10px] font-normal text-slate-500">veterinario / vet123</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setUsername('comercializador'); setPassword('comercial123'); }}
                  className="py-2 px-2 text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-slate-900 cursor-pointer text-center transition-colors"
                >
                  💼 Comercializador
                  <span className="block text-[10px] font-normal text-slate-500">comercializador / comercial123</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="username" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Usuario
              </label>
              <input
                id="username"
                type="text"
                placeholder="Tu nombre de usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password" className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Tu contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  title={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors cursor-pointer bg-transparent border-0 p-0 flex items-center justify-center"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <div className="login-error">{error}</div>}

            <SubmitButton
              id="login-btn"
              isSubmitting={loading}
              label="Iniciar Sesión"
              loadingLabel="Iniciando..."
              className="w-full py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2"
            />
          </form>

          <div className="mt-6 text-center">
            <Link
              to="/"
              className="text-sm font-medium text-slate-500 hover:text-emerald-600 transition-colors inline-flex items-center justify-center gap-1.5"
            >
              <span>←</span> Volver a inicio
            </Link>
          </div>

          <p className="text-center text-xs text-slate-400 mt-6 mb-0">
            AgroControl v1.0 · Gestión Integral de Ganado Bovino
          </p>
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

        {/* Overlay oscuro semitransparente para legibilidad */}
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/30" />

        {/* Contenido superpuesto sobre el carrusel */}
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold uppercase tracking-wider w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {CAROUSEL_SLIDES[currentSlide].tag}
          </div>

          <div className="max-w-xl space-y-5">
            <h2 className="font-sans text-3xl xl:text-4xl font-bold text-white leading-tight tracking-tight drop-shadow-sm">
              La herramienta definitiva para el confinamiento y engorde bovino en Bolivia.
            </h2>
            <p className="text-slate-200 text-base leading-relaxed">
              Controla pesajes, GMD diaria, dietas, costos y sanidad desde cualquier corral o dispositivo.
            </p>

            {/* Indicadores del carrusel */}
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
