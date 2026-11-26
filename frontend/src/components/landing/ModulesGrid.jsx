import { motion } from 'framer-motion';
import { Layers, Tag, Scale, Salad, Stethoscope, DollarSign, BarChart3, Users } from 'lucide-react';

const customEase = [0.16, 1, 0.3, 1];

// Variantes para Scroll Reveal con Stagger en la grilla
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: customEase,
    },
  },
};

export default function ModulesGrid() {
  const modules = [
    {
      icon: <Layers size={24} />,
      title: "Gestión de Lotes",
      desc: "Administra potreros, superficies en hectáreas, cargas animales por m² y capacidad máxima de cabezas.",
      color: "emerald"
    },
    {
      icon: <Tag size={24} />,
      title: "Registro Individual",
      desc: "Identifica cada animal por arete, raza, sexo, peso de ingreso, origen y estado productivo.",
      color: "blue"
    },
    {
      icon: <Scale size={24} />,
      title: "Pesajes y GMD",
      desc: "Captura pesajes en corral y calcula automáticamente la Ganancia Media Diaria (kg/día) e incremento total.",
      color: "teal"
    },
    {
      icon: <Salad size={24} />,
      title: "Alimentación y Dietas",
      desc: "Formula raciones (TMR), registra consumo de alimento diario y evalúa la conversión alimenticia por lote.",
      color: "purple"
    },
    {
      icon: <Stethoscope size={24} />,
      title: "Sanidad Veterinaria",
      desc: "Control de vacunas, fármacos y dosis. Cálculo automático de la fecha apta para faeno (periodo de retiro).",
      color: "rose"
    },
    {
      icon: <DollarSign size={24} />,
      title: "Control de Costos",
      desc: "Clasifica egresos por nutrición, sanidad y mantenimiento para conocer el costo por kilo ganado.",
      color: "amber"
    },
    {
      icon: <BarChart3 size={24} />,
      title: "Reportes y Análisis",
      desc: "Genera informes gerenciales filtrables por lote/fecha con exportación limpia a CSV y PDF para bancos y socios.",
      color: "indigo"
    },
    {
      icon: <Users size={24} />,
      title: "Usuarios y Roles",
      desc: "Asigna permisos diferenciados para propietarios, administradores de confinamiento, veterinarios y vaqueros.",
      color: "cyan"
    }
  ];

  return (
    <motion.section
      className="modules-section scroll-mt-24"
      id="modulos"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, ease: customEase }}
    >
      <div className="landing-container">
        <div className="section-header center">
          <span className="section-subtitle">FUNCIONALIDADES INTEGRADAS</span>
          <h2 className="section-title">Todo lo que necesitas para tu <span className="text-gradient-emerald">engorde de precisión</span></h2>
          <p className="section-description">
            Diseñado específicamente para las exigencias operativas del sector ganadero bovino.
          </p>
        </div>

        <motion.div
          className="modules-grid"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
        >
          {modules.map((m, idx) => (
            <motion.div
              key={idx}
              className="module-card glass-card cursor-pointer select-none"
              variants={cardVariants}
              whileHover={{
                y: -6,
                transition: { duration: 0.25, ease: customEase },
              }}
              whileTap={{
                scale: 0.98,
                y: -2,
                transition: { duration: 0.15, ease: "easeOut" },
              }}
            >
              {/* Icono con animación en hover y tap para pantallas táctiles */}
              <motion.div
                className={`module-icon icon-${m.color}`}
                whileHover={{ scale: 1.12, rotate: 5 }}
                whileTap={{ scale: 1.08, rotate: 3 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {m.icon}
              </motion.div>
              <h3 className="module-title">{m.title}</h3>
              <p className="module-desc">{m.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
}
