import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import login1 from '../../assets/login-1.jpg';
import login2 from '../../assets/login-2.jpg';
import login3 from '../../assets/login-3.jpg';

const SLIDES = [
  {
    src: login1,
    alt: 'Ganado Nelore en confinamiento moderno en Santa Cruz, Bolivia',
    badge: 'Confinamiento de Precisión',
    title: 'Control total de corrales, dietas y ganancia diaria',
    subtitle: 'Supervisa cada tropa desde su ingreso hasta la salida a faena con datos en tiempo real.',
  },
  {
    src: login2,
    alt: 'Pesaje digital y manejo bovino en corral tecnológico',
    badge: 'Pesajes y GMD Automática',
    title: 'Captura de pesajes ágil directamente en la manga',
    subtitle: 'Calcula automáticamente la GMD (kg/día) e identifica animales con bajo rendimiento.',
  },
  {
    src: login3,
    alt: 'Ganado bovino en pasturas tropicales de Bolivia',
    badge: 'Bolsa Ganadera Bolivia',
    title: 'Conecta tu producción con compradores verificados',
    subtitle: 'Publica lotes disponibles para venta y negocia directamente sin intermediarios.',
  },
];

export default function FieldShowcaseCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  };

  return (
    <section className="py-10 sm:py-14 bg-slate-50">
      <div className="landing-container">
        <div className="relative w-full h-[300px] sm:h-[400px] lg:h-[460px] rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-slate-900">
          <AnimatePresence mode="wait">
            <motion.img
              key={current}
              src={SLIDES[current].src}
              alt={SLIDES[current].alt}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              className="absolute inset-0 w-full h-full object-cover"
            />
          </AnimatePresence>

          {/* Overlay oscuro profesional para contraste de texto */}
          <div className="absolute inset-0 bg-black/35" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

          {/* Contenido superpuesto responsivo */}
          <div className="relative z-10 h-full flex flex-col justify-between p-5 sm:p-8 lg:p-10">
            {/* Top Bar: Badge + Controles táctiles */}
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                <Sparkles size={13} className="text-emerald-400 shrink-0" />
                <span>{SLIDES[current].badge}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Imagen anterior"
                  className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Siguiente imagen"
                  className="w-10 h-10 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Bottom Content: Título, Subtítulo e Indicadores */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-1.5">
                <h3 className="font-sans text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-snug tracking-tight m-0">
                  {SLIDES[current].title}
                </h3>
                <p className="font-sans text-xs sm:text-sm lg:text-base text-slate-200 m-0 leading-relaxed">
                  {SLIDES[current].subtitle}
                </p>
              </div>

              {/* Dots indicadores */}
              <div className="flex items-center gap-2 shrink-0">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.badge}
                    type="button"
                    onClick={() => setCurrent(idx)}
                    aria-label={`Ir a imagen ${idx + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === current ? 'w-8 bg-emerald-400' : 'w-2.5 bg-white/45 hover:bg-white/75'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
