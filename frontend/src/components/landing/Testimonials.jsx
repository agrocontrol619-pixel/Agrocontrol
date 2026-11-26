import { Star, Quote } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      name: "Don Juan Carlos Justiniano",
      role: "Propietario de Feedlot (600 cabezas)",
      location: "Montero, Santa Cruz 🇧🇴",
      avatar: "👨‍🌾",
      quote: "AgroControl nos permitió saber con precisión matemática qué lote está rindiendo más. El cálculo automático de GMD nos ahorró horas de trabajo en Excel y eliminó los errores de peso.",
      stars: 5
    },
    {
      name: "Dra. Sofía Morales",
      role: "Veterinaria y Asesora Nutricional",
      location: "Trinidad, Beni 🇧🇴",
      avatar: "👩‍⚕️",
      quote: "El control de periodo de retiro de fármacos es sencillamente genial. Nos da total seguridad antes de enviar animales al matadero, garantizando la inocuidad y evitando sanciones.",
      stars: 5
    },
    {
      name: "Ing. Mario Zenteno",
      role: "Administrador Agropecuario",
      location: "Yacuiba, Tarija 🇧🇴",
      avatar: "🤠",
      quote: "Poder ver el ranking de precios de la carne por departamento y exportar balances financieros en PDF para el banco en minutos hizo que la gestión del confinamiento fuera 100% profesional.",
      stars: 5
    }
  ];

  return (
    <section className="py-20 bg-slate-900 text-white border-t border-slate-800" id="testimonios">
      <div className="landing-container">
        <div className="section-header center">
          <span className="text-[11px] font-bold tracking-widest uppercase text-emerald-400 block mb-2">
            TESTIMONIOS REALES
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            Lo que dicen los <span className="text-emerald-400">productores ganaderos</span>
          </h2>
          <p className="text-slate-300 text-base max-w-2xl mx-auto">
            Experiencias de quienes ya transformaron la eficiencia de su engorde.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div key={idx} className="bg-slate-800/80 border border-slate-700 rounded-xl p-6 shadow-md flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(t.stars)].map((_, i) => (
                      <Star key={i} size={16} fill="#f59e0b" color="#f59e0b" />
                    ))}
                  </div>
                  <Quote size={24} className="text-emerald-400/50" />
                </div>

                <p className="text-slate-200 text-sm leading-relaxed mb-6">“{t.quote}”</p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-700">
                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-lg">{t.avatar}</div>
                <div>
                  <h4 className="text-sm font-bold text-white m-0">{t.name}</h4>
                  <span className="block text-xs text-emerald-400">{t.role}</span>
                  <span className="block text-[11px] text-slate-400">{t.location}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
