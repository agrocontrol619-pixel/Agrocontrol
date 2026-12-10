import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const VARIANT_STYLES = {
  view:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  qr:     'bg-purple-50 text-purple-700 border-purple-200',
  edit:   'bg-blue-50 text-blue-700 border-blue-200',
  delete: 'bg-red-50 text-red-700 border-red-200',
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

export const actionItemVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 4 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 400, damping: 20 },
  },
};

/**
 * Contenedor con animación en cascada (staggerChildren) para botones de acción de tabla.
 */
export function ActionButtonGroup({ children, className = '' }) {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`inline-flex items-center gap-1.5 ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Botón de acción táctil reutilizable para tablas (Ver, QR, Editar, Eliminar).
 * Mantiene el color pastel fijo y anima escala, elevación, sombra y tooltip al hacer hover.
 */
export default function ActionButton({
  variant = 'view',
  tooltip,
  icon,
  to,
  onClick,
  className = '',
  type = 'button',
}) {
  const colorClasses = VARIANT_STYLES[variant] || VARIANT_STYLES.view;
  const baseClasses = `group relative inline-flex items-center justify-center w-11 h-11 md:w-9 md:h-9 rounded-lg border shadow-xs hover:shadow-md transition-shadow cursor-pointer select-none ${colorClasses} ${className}`;

  const tooltipNode = tooltip ? (
    <span
      role="tooltip"
      className="hidden md:block pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-sm transition-all duration-150 group-hover:opacity-100 group-hover:-translate-y-0.5 z-30"
    >
      {tooltip}
    </span>
  ) : null;

  if (to) {
    return (
      <motion.div
        variants={actionItemVariants}
        whileHover={{ scale: 1.1, y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        className="inline-flex"
      >
        <Link to={to} className={baseClasses} aria-label={tooltip}>
          {icon}
          {tooltipNode}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      aria-label={tooltip}
      variants={actionItemVariants}
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={baseClasses}
    >
      {icon}
      {tooltipNode}
    </motion.button>
  );
}
