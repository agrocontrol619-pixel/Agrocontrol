import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, TrendingUp, Scale, Beef, Activity, ShoppingBag } from 'lucide-react';
import SelfDrawingCow from './SelfDrawingCow';

// Curva de aceleración orgánica premium
const customEase = [0.16, 1, 0.3, 1];

// Variantes para animación en cascada (Stagger) de la columna izquierda
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: customEase,
    },
  },
};

export default function Hero() {
  return (
    <section className="hero-section relative overflow-hidden bg-slate-50" id="hero">
      {/* Glow Gradient de fondo detrás de la vaca SVG y el título */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full bg-emerald-100 blur-3xl opacity-50 pointer-events-none z-0"
      />
      <div
        aria-hidden="true"
        className="absolute top-12 right-0 w-[380px] h-[380px] rounded-full bg-emerald-100 blur-3xl opacity-40 pointer-events-none z-0"
      />

      <div className="landing-container hero-grid relative z-10">
        {/* Left Column: Text & CTAs con Stagger */}
        <motion.div
          className="hero-content relative"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Ilustración SVG que se dibuja: visible en móvil y desktop sin tapar el texto */}
          <div className="absolute -top-10 right-0 sm:-top-12 sm:-right-6 md:-right-8 opacity-20 sm:opacity-25 pointer-events-none z-0 w-44 sm:w-60 md:w-72">
            <SelfDrawingCow />
          </div>

          <motion.h1 className="hero-title relative z-10 text-slate-900 font-bold" variants={itemVariants}>
            Toma el control total del <span className="text-emerald-600">engorde de tu ganado</span>
          </motion.h1>

          <motion.p className="hero-subtitle relative z-10 text-slate-600" variants={itemVariants}>
            Registra pesajes en corral, calcula la <strong className="text-slate-900">GMD (Ganancia Media Diaria)</strong> automáticamente, administra dietas, costos y alertas sanitarias sin complicaciones en Excel.
          </motion.p>

          {/* CTA Buttons interactivos con hover & tap */}
          <motion.div className="hero-ctas relative z-10 flex flex-wrap items-center gap-3" variants={itemVariants}>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={{ ease: customEase, duration: 0.2 }}>
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base px-6 py-3.5 rounded-lg shadow-md transition-colors"
              >
                <span className="text-white">Comenzar Gratis</span>
                <ArrowRight size={18} className="text-white" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} transition={{ ease: customEase, duration: 0.2 }}>
              <a
                href="#bolsa-ganadera"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-semibold text-base px-5 py-3.5 rounded-lg shadow-sm transition-colors"
              >
                <ShoppingBag size={18} className="text-emerald-600" />
                <span>Vender mi ganado</span>
              </a>
            </motion.div>
          </motion.div>

          {/* Trust Micro-Text */}
          <motion.div className="hero-trust relative z-10 text-slate-600" variants={itemVariants}>
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald-600" /> Sin tarjeta de crédito
            </div>
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald-600" /> Configuración en 10 min
            </div>
            <div className="trust-item">
              <CheckCircle2 size={16} className="text-emerald-600" /> Soporte en Bolivia
            </div>
          </motion.div>
        </motion.div>

        {/* Right Column: Visual Mockup ordenado con Flex/Grid (sin superposiciones) */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.1, ease: customEase }}
        >
          <motion.div
            animate={{ y: [-4, 4, -4] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <div className="bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
              {/* Barra superior estilo ventana */}
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                </div>
                <div className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Beef size={14} className="text-emerald-600" />
                  <span>AgroControl Panel — Santa Cruz, BO</span>
                </div>
              </div>

              {/* Cuerpo del Mockup en Flex/Grid limpio */}
              <div className="p-5 space-y-4 bg-white">
                {/* Fila 1: KPIs superiores en Grid 2 columnas (sin position absolute) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50/70 border border-emerald-100">
                    <div className="w-9 h-9 rounded-lg bg-white border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 shadow-xs">
                      <TrendingUp size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                        GMD Promedio
                      </span>
                      <span className="block text-base font-bold text-slate-900 truncate">
                        +1.45 kg/día
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50/70 border border-blue-100">
                    <div className="w-9 h-9 rounded-lg bg-white border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 shadow-xs">
                      <Scale size={18} />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 truncate">
                        Censo Activo
                      </span>
                      <span className="block text-base font-bold text-slate-900 truncate">
                        1,240 Cabezas
                      </span>
                    </div>
                  </div>
                </div>

                {/* Fila 2: Tarjeta de Gráfica */}
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[11px] font-medium text-slate-500">
                        Evolución de Ganancia de Peso
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 m-0 truncate">
                        Lote 04 - Nelore Confinamiento
                      </h4>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold shrink-0">
                      <Activity size={12} className="animate-pulse" /> Tiempo Real
                    </span>
                  </div>

                  {/* Barras de evolución ordenadas con Flexbox */}
                  <div className="h-32 flex items-end justify-between gap-2 pt-2">
                    {[
                      { label: 'Sem 1', height: '42%', color: 'bg-slate-300' },
                      { label: 'Sem 2', height: '56%', color: 'bg-slate-300' },
                      { label: 'Sem 3', height: '70%', color: 'bg-emerald-300' },
                      { label: 'Sem 4', height: '88%', color: 'bg-emerald-500' },
                      { label: 'Sem 5', height: '82%', color: 'bg-emerald-400' },
                      { label: 'Hoy',   height: '96%', color: 'bg-emerald-600' },
                    ].map((bar) => (
                      <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <div className="w-full max-w-[32px] bg-slate-200/70 rounded-t-md h-full flex items-end overflow-hidden">
                          <div className={`w-full ${bar.color} rounded-t-md transition-all`} style={{ height: bar.height }} />
                        </div>
                        <span className="text-[10px] font-medium text-slate-500">{bar.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fila 3: Sub métricas en Grid 3 columnas */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">
                      Consumo MS/Día
                    </span>
                    <span className="block text-sm font-bold text-emerald-600 mt-0.5">
                      10.2 kg
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">
                      Costo x Kg
                    </span>
                    <span className="block text-sm font-bold text-slate-900 mt-0.5">
                      Bs. 9.80
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-center">
                    <span className="block text-[10px] font-semibold uppercase tracking-wide text-slate-500 truncate">
                      Días a Faena
                    </span>
                    <span className="block text-sm font-bold text-amber-600 mt-0.5">
                      18 días
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
