import { useRef } from 'react';
import { Lottie } from 'lottie-react';
import { motion, useInView } from 'framer-motion';
import cattleAnimData from '../../assets/cattle-animation.json';

/**
 * CattleLottie
 * Componente que reproduce animaciones Lottie (.json) de ganado.
 * - Renderizado en SVG nativo para máxima nitidez en pantallas Retina/Móviles
 * - Reproducción en bucle (loop={true})
 * - Sin controles
 * - Activo cuando entra al viewport con amount: 0.1 (disparo temprano en móviles)
 * - Dimensiones fluidas y responsivas
 */
export default function CattleLottie({
  animationData = cattleAnimData,
  className = "",
  size,
  filter = "none",
}) {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: false, amount: 0.1 });
  const lottieRef = useRef(null);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`relative flex items-center justify-center ${className}`}
      style={{ filter }}
    >
      <div
        className={
          size
            ? ""
            : "w-36 h-28 sm:w-44 sm:h-32 md:w-52 md:h-36"
        }
        style={size ? { width: size, height: typeof size === 'number' ? size * 0.75 : size } : undefined}
      >
        <Lottie
          lottieRef={lottieRef}
          animationData={animationData}
          loop={true}
          autoplay={isInView}
          renderer="svg"
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </motion.div>
  );
}
