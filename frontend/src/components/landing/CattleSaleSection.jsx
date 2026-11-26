import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, ArrowRight, CheckCircle2, AlertCircle, Loader2, Sparkles, Scale, MapPin, Calendar, Camera, Upload, X } from 'lucide-react';
import axios from 'axios';

const DEPARTAMENTOS_BOLIVIA = [
  "Santa Cruz",
  "Beni",
  "Cochabamba",
  "Tarija",
  "Chuquisaca",
  "La Paz",
  "Pando",
  "Oruro",
  "Potosí"
];

const customEase = [0.16, 1, 0.3, 1];

export default function CattleSaleSection() {
  const [formData, setFormData] = useState({
    nombre: '',
    telefono: '',
    departamento: 'Santa Cruz',
    cantidad_cabezas: '',
    edad_meses: '18',
    peso_promedio: ''
  });

  const [fotoFile, setFotoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrorMsg('Por favor selecciona un archivo de imagen válido (JPG, PNG, WebP).');
        return;
      }
      setFotoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setErrorMsg('');
    }
  };

  const handleRemoveFoto = () => {
    setFotoFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccess(false);

    try {
      // Usamos FormData para admitir subida multipart (con foto)
      const data = new FormData();
      data.append('nombre', formData.nombre);
      data.append('telefono', formData.telefono);
      data.append('departamento', formData.departamento);
      data.append('cantidad_cabezas', parseInt(formData.cantidad_cabezas, 10));
      data.append('edad_meses', parseInt(formData.edad_meses, 10) || 18);
      data.append('peso_promedio', parseFloat(formData.peso_promedio));
      if (fotoFile) {
        data.append('foto', fotoFile);
      }

      const response = await axios.post('/api/cattle-offers/', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data?.success || response.status === 201) {
        setSuccess(true);
        setFormData({
          nombre: '',
          telefono: '',
          departamento: 'Santa Cruz',
          cantidad_cabezas: '',
          edad_meses: '18',
          peso_promedio: ''
        });
        handleRemoveFoto();
      }
    } catch (err) {
      console.error("Error al publicar oferta de ganado:", err);
      const serverError = err.response?.data?.errors;
      if (serverError) {
        const firstKey = Object.keys(serverError)[0];
        setErrorMsg(`${firstKey}: ${serverError[firstKey]}`);
      } else {
        setErrorMsg('No se pudo enviar la oferta. Revisa tu conexión o contáctanos por WhatsApp.');
      }
    } finally {
      setLoading(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    "Hola equipo de AgroControl, tengo un lote de ganado disponible para la venta y me gustaría conectar con compradores/confinamientos."
  );
  const whatsappUrl = `https://wa.me/59170000000?text=${whatsappMessage}`;

  return (
    <motion.section
      className="py-16 md:py-24 bg-slate-900 text-white border-t border-slate-800 scroll-mt-24"
      id="bolsa-ganadera"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.8, ease: customEase }}
    >
      <div className="landing-container">
        {/* Panel Principal Modern AgriTech sobre fondo oscuro */}
        <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-6 sm:p-10 md:p-14 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            {/* Columna Izquierda: Información de la Bolsa Ganadera (Texto blanco alto contraste) */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-xs font-bold uppercase tracking-wider text-emerald-400 w-fit mb-4">
                <Sparkles size={14} className="text-emerald-400" />
                Bolsa Ganadera AgroControl
              </div>

              <h2 className="font-sans text-3xl sm:text-4xl lg:text-[40px] leading-[1.15] text-white font-bold tracking-tight mb-4">
                ¿Tienes ganado listo para el mercado?
              </h2>

              <p className="font-sans text-base sm:text-lg text-slate-300 leading-relaxed mb-6">
                Conectamos tu producción con los principales confinamientos y compradores de Bolivia. Obtén precios competitivos sin intermediarios abusivos.
              </p>

              <div className="space-y-3 mb-8">
                <div className="flex items-center gap-3 text-sm text-slate-200 font-medium">
                  <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0" />
                  <span>Sin comisiones ocultas por publicación</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-200 font-medium">
                  <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0" />
                  <span>Confinamientos activos en Santa Cruz, Beni y Cochabamba</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-200 font-medium">
                  <CheckCircle2 size={18} className="text-emerald-400 flex-shrink-0" />
                  <span>Contacto directo en menos de 24 horas</span>
                </div>
              </div>

              {/* Botón secundario de WhatsApp */}
              <div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-600 text-white bg-slate-800 hover:bg-emerald-600 hover:border-emerald-500 font-sans font-semibold text-sm transition-all duration-200 shadow-sm w-full sm:w-auto text-center"
                >
                  <MessageSquare size={18} className="text-emerald-400" />
                  Contactar por WhatsApp
                </a>
              </div>
            </div>

            {/* Columna Derecha: Formulario limpio y estructurado */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-lg">
              <div className="mb-6">
                <h3 className="font-sans text-2xl text-slate-900 font-bold mb-1">
                  Publica tu Lote de Ganado
                </h3>
                <p className="text-xs sm:text-sm text-slate-500">
                  Completa los datos de tu tropa y sube una fotografía para mayor interés de compra.
                </p>
              </div>

              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 p-4 rounded-lg bg-emerald-50 border border-emerald-600 text-slate-700 flex items-start gap-3 text-sm"
                >
                  <CheckCircle2 size={20} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-medium">¡Oferta recibida con éxito!</strong>
                    <span>Tu lote ya está registrado con sus datos y foto. Un asesor de confinamientos se comunicará contigo al número proporcionado.</span>
                  </div>
                </motion.div>
              )}

              {errorMsg && (
                <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 flex items-start gap-3 text-sm">
                  <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-medium">Hubo un problema</strong>
                    <span>{errorMsg}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nombre completo */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      name="nombre"
                      required
                      value={formData.nombre}
                      onChange={handleChange}
                      placeholder="Ej. Juan Pérez Aguilera"
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
                    />
                  </div>

                  {/* Teléfono / WhatsApp */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      name="telefono"
                      required
                      value={formData.telefono}
                      onChange={handleChange}
                      placeholder="+591 70000000"
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
                    />
                  </div>
                </div>

                {/* Departamento */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Departamento / Ubicación del ganado *
                  </label>
                  <div className="relative">
                    <select
                      name="departamento"
                      value={formData.departamento}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors appearance-none cursor-pointer"
                    >
                      {DEPARTAMENTOS_BOLIVIA.map(dep => (
                        <option key={dep} value={dep}>{dep}</option>
                      ))}
                    </select>
                    <MapPin size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                  </div>
                </div>

                {/* Fila: Cabezas, Edad y Peso Promedio */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Cantidad de cabezas */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Cant. cabezas *
                    </label>
                    <input
                      type="number"
                      name="cantidad_cabezas"
                      required
                      min="1"
                      step="1"
                      value={formData.cantidad_cabezas}
                      onChange={handleChange}
                      placeholder="Ej. 120"
                      className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
                    />
                  </div>

                  {/* Edad aproximada (meses) */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Edad (meses) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="edad_meses"
                        required
                        min="1"
                        max="120"
                        step="1"
                        value={formData.edad_meses}
                        onChange={handleChange}
                        placeholder="Ej. 18"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
                      />
                      <Calendar size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>
                  </div>

                  {/* Peso promedio */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Peso prom. (kg) *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        name="peso_promedio"
                        required
                        min="50"
                        step="0.5"
                        value={formData.peso_promedio}
                        onChange={handleChange}
                        placeholder="Ej. 340.5"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-emerald-600 transition-colors"
                      />
                      <Scale size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>
                  </div>
                </div>

                {/* Subir Foto del Ganado */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                    Fotografía del lote o animales (opcional)
                  </label>
                  
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                    id="foto-ganado-input"
                  />

                  {previewUrl ? (
                    <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-emerald-50 p-2 flex items-center gap-4">
                      <img
                        src={previewUrl}
                        alt="Vista previa del ganado"
                        className="w-20 h-20 object-cover rounded-lg border border-slate-300"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="block text-xs font-medium text-slate-700 truncate">
                          {fotoFile?.name}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {(fotoFile?.size / 1024 / 1024).toFixed(2)} MB · Imagen lista
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleRemoveFoto}
                        className="p-1.5 rounded-full hover:bg-white text-red-600 transition-colors cursor-pointer mr-2"
                        title="Quitar foto"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="foto-ganado-input"
                      className="border-2 border-dashed border-slate-300 hover:border-emerald-600 bg-white hover:bg-emerald-50/50 rounded-lg p-4 flex flex-col items-center justify-center text-center cursor-pointer transition-colors"
                    >
                      <Camera size={24} className="text-slate-700 mb-1" />
                      <span className="text-xs font-medium text-slate-700">
                        Haz clic para subir una foto del ganado
                      </span>
                      <span className="text-[11px] text-slate-500 mt-0.5">
                        Formatos JPG, PNG o WebP (Hasta 10MB)
                      </span>
                    </label>
                  )}
                </div>

                {/* Botón de Envío */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-lg bg-emerald-600 text-white font-sans font-semibold text-sm hover:bg-emerald-700 shadow-sm active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer shadow-sm"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Publicando oferta...
                      </>
                    ) : (
                      <>
                        Publicar Oferta <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

          </div>
        </div>
      </div>
    </motion.section>
  );
}
