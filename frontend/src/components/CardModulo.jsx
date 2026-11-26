import React from 'react';
import { useNavigate } from 'react-router-dom';

const colorStyles = {
  green:  'bg-emerald-50 text-emerald-600 border-emerald-100',
  blue:   'bg-blue-50 text-blue-600 border-blue-100',
  orange: 'bg-amber-50 text-amber-600 border-amber-100',
  purple: 'bg-purple-50 text-purple-600 border-purple-100',
  rose:   'bg-rose-50 text-rose-600 border-rose-100',
  yellow: 'bg-yellow-50 text-yellow-600 border-yellow-100',
};

export default function CardModulo({
  titulo,
  subtitulo,
  icono: IconComponent,
  color = 'green',
  ruta,
  onClick,
  badge,
}) {
  const navigate = useNavigate();

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
    } else if (ruta) {
      navigate(ruta);
    }
  };

  const iconTone = colorStyles[color] || colorStyles.green;

  return (
    <button
      type="button"
      onClick={handleClick}
      className="group relative flex flex-col items-center justify-center p-4 sm:p-5 rounded-xl 
        bg-white hover:bg-slate-50 border border-slate-200 shadow-sm hover:shadow-md
        transition-all duration-200 ease-out 
        active:scale-98
        w-full text-center cursor-pointer select-none"
    >
      {badge && (
        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-50 text-red-600 border border-red-200">
          {badge}
        </span>
      )}

      {/* Contenedor ícono pastel */}
      <div
        className={`w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center border mb-2.5 ${iconTone}`}
      >
        {React.isValidElement(IconComponent) ? (
          IconComponent
        ) : IconComponent ? (
          <IconComponent size={22} strokeWidth={2} />
        ) : null}
      </div>

      {/* Título y subtítulo */}
      <span className="text-xs sm:text-sm font-bold tracking-tight text-slate-900 font-sans">
        {titulo}
      </span>

      {subtitulo && (
        <span className="text-[11px] text-slate-500 mt-0.5 font-sans">
          {subtitulo}
        </span>
      )}
    </button>
  );
}
