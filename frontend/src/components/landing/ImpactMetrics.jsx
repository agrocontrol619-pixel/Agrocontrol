import { motion } from 'framer-motion';
import { Clock, TrendingUp, Shield, AlertTriangle } from 'lucide-react';

const customEase = [0.16, 1, 0.3, 1];

export default function ImpactMetrics() {
  const metrics = [
    {
      icon: <Clock size={28} className="metric-icon green" />,
      value: "Hasta 30%",
      label: "Reducción en tiempo de registro",
      desc: "Registra pesajes desde el celular directamente en el corral.",
      gradient: "from-emerald-500/10 to-emerald-500/5",
      borderColor: "border-emerald-500/20"
    },
    {
      icon: <TrendingUp size={28} className="metric-icon blue" />,
      value: "100%",
      label: "Cálculo automático de GMD",
      desc: "Conoce al instante la ganancia diaria de peso por animal y lote.",
      gradient: "from-blue-500/10 to-blue-500/5",
      borderColor: "border-blue-500/20"
    },
    {
      icon: <Shield size={28} className="metric-icon purple" />,
      value: "Trazabilidad",
      label: "100% por animal y por lote",
      desc: "Historial completo desde el ingreso hasta la venta o faeno.",
      gradient: "from-purple-500/10 to-purple-500/5",
      borderColor: "border-purple-500/20"
    },
    {
      icon: <AlertTriangle size={28} className="metric-icon red" />,
      value: "Cero Riesgo",
      label: "Alertas sanitarias de retiro",
      desc: "Evita sanciones garantizando el cumplimiento de días libres de fármacos.",
      gradient: "from-red-500/10 to-red-500/5",
      borderColor: "border-red-500/20"
    }
  ];

  return (
    <motion.section
      className="impact-metrics-section scroll-mt-24"
      id="caracteristicas"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, ease: customEase }}
    >
      <div className="landing-container">
        <div className="metrics-grid">
          {metrics.map((m, idx) => (
            <motion.div
              key={idx}
              className={`metric-card glass-card ${m.borderColor} cursor-pointer select-none`}
              whileHover={{ y: -5, transition: { duration: 0.2, ease: customEase } }}
              whileTap={{ scale: 0.98, transition: { duration: 0.15 } }}
            >
              <div className="metric-header">
                {m.icon}
                <span className="metric-val">{m.value}</span>
              </div>
              <h3 className="metric-title">{m.label}</h3>
              <p className="metric-desc">{m.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
