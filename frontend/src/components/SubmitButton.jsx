import { motion, AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';

/**
 * Botón de envío con estado de carga animado usando Framer Motion y Loader2.
 */
export default function SubmitButton({
  isSubmitting = false,
  label = 'Guardar',
  loadingLabel = 'Guardando...',
  className = 'btn btn-primary',
  type = 'submit',
  id,
  onClick,
}) {
  return (
    <motion.button
      id={id}
      type={type}
      onClick={onClick}
      disabled={isSubmitting}
      whileHover={!isSubmitting ? { scale: 1.01 } : undefined}
      whileTap={!isSubmitting ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={`${className} min-h-[44px] relative overflow-hidden disabled:opacity-70 disabled:cursor-not-allowed`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isSubmitting ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center justify-center gap-2"
          >
            <Loader2 size={16} className="animate-spin" />
            <span>{loadingLabel}</span>
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="inline-flex items-center justify-center gap-2"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
