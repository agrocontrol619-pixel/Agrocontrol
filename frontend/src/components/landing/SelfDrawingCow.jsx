import { motion } from 'framer-motion';

/**
 * SelfDrawingCow
 * Line art continuo de ganado vacuno/toro minimalista
 * Usa framer-motion con pathLength para animar el trazo en 2.4s con curva suave.
 * Trazo: #0f3e17 (Forest Ink)
 */
export default function SelfDrawingCow({ className = "", width, height }) {
  const drawTransition = {
    duration: 2.5,
    ease: [0.16, 1, 0.3, 1], // Curva Ease Health suave y orgánica
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1 }}
      className={`pointer-events-none select-none w-full max-w-[280px] sm:max-w-[340px] md:max-w-[420px] ${className}`}
    >
      <svg
        viewBox="0 0 500 360"
        width={width}
        height={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto overflow-visible block"
      >
        {/* Contorno y silueta continua del lomo, cuernos, cabeza y cuerpo */}
        <motion.path
          d="M 120 180 
             C 120 130, 150 100, 190 95
             C 205 70, 225 40, 240 25
             C 245 45, 235 75, 230 90
             C 255 88, 275 88, 300 90
             C 295 75, 285 45, 290 25
             C 305 40, 325 70, 340 95
             C 380 100, 410 130, 410 180
             C 410 210, 385 240, 350 255
             C 370 280, 380 320, 375 345
             L 345 345
             C 345 315, 335 285, 315 270
             C 285 275, 245 275, 215 270
             C 195 285, 185 315, 185 345
             L 155 345
             C 150 320, 160 280, 180 255
             C 145 240, 120 210, 120 180 Z"
          stroke="#0f3e17"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={drawTransition}
        />

        {/* Detalles sutiles del rostro: testuz, orejas y morro */}
        <motion.path
          d="M 200 130 C 170 120, 145 135, 140 155 C 150 160, 175 155, 195 145"
          stroke="#0f3e17"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ ...drawTransition, delay: 0.3 }}
        />
        <motion.path
          d="M 330 130 C 360 120, 385 135, 390 155 C 380 160, 355 155, 335 145"
          stroke="#0f3e17"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ ...drawTransition, delay: 0.3 }}
        />

        {/* Ojos minimalistas */}
        <motion.path
          d="M 215 165 C 220 160, 230 160, 235 165"
          stroke="#0f3e17"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ ...drawTransition, delay: 0.7 }}
        />
        <motion.path
          d="M 295 165 C 300 160, 310 160, 315 165"
          stroke="#0f3e17"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ ...drawTransition, delay: 0.7 }}
        />

        {/* Morro y ollares estilizados */}
        <motion.path
          d="M 235 220 C 245 212, 285 212, 295 220 C 295 238, 235 238, 235 220 Z"
          stroke="#0f3e17"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ ...drawTransition, delay: 0.9 }}
        />
        <motion.circle
          cx="255"
          cy="225"
          r="2.5"
          fill="#0f3e17"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.5, duration: 0.3 }}
        />
        <motion.circle
          cx="275"
          cy="225"
          r="2.5"
          fill="#0f3e17"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 1.5, duration: 0.3 }}
        />
      </svg>
    </motion.div>
  );
}
