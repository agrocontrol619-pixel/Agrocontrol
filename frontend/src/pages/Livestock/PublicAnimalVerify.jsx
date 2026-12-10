import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShieldCheck, AlertTriangle, ShieldAlert, Beef, Scale,
  Stethoscope, MapPin, Calendar, CheckCircle2, ArrowRight, AlertCircle
} from 'lucide-react';
import api from '../../services/api';

export default function PublicAnimalVerify() {
  const { arete } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadVerify = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/public/animals/${encodeURIComponent(arete)}/verify/`);
        setData(res.data);
      } catch (err) {
        setError(
          err.response?.data?.error ||
          `No se pudo verificar el expediente del arete #${arete}.`
        );
      } finally {
        setLoading(false);
      }
    };
    loadVerify();
  }, [arete]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 gap-3">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-medium text-slate-500">Verificando expediente QR #{arete}…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertCircle size={28} />
          </div>
          <h1 className="text-lg font-bold text-slate-900">Expediente no encontrado</h1>
          <p className="text-sm text-slate-500">{error}</p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
          >
            Ir a AgroControl
          </Link>
        </div>
      </div>
    );
  }

  const { animal, sanidad, pesajes, tratamientos } = data;

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Sello de Verificación */}
        <div className="bg-emerald-700 text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck size={28} />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-200 block">
                AgroControl (+Peso) · Trazabilidad QR
              </span>
              <h1 className="text-xl font-black tracking-tight m-0 text-white">
                Expediente Bovino Verificado
              </h1>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-emerald-800 text-xs font-extrabold self-start sm:self-auto">
            <CheckCircle2 size={14} /> Arete #{animal.arete}
          </span>
        </div>

        {/* Ficha Principal */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3.5">
              {animal.foto_url ? (
                <img
                  src={animal.foto_url}
                  alt={animal.arete}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Beef size={28} />
                </div>
              )}
              <div>
                <h2 className="text-lg font-black text-slate-900 m-0">
                  Arete #{animal.arete} — {animal.raza}
                </h2>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-2 flex-wrap">
                  <span>Edad: {animal.edad_meses} meses</span>
                  <span>·</span>
                  <span>Ingreso: {animal.fecha_entrada}</span>
                  {animal.lote && (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <MapPin size={12} /> {animal.lote.nombre} ({animal.lote.codigo})
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                animal.estado === 'ACTIVO'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Estado: {animal.estado}
            </span>
          </div>

          {/* Métricas de Peso y Sanidad */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Peso Entrada</span>
              <strong className="text-base text-slate-900">{animal.peso_entrada} kg</strong>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">Peso Actual</span>
              <strong className="text-base text-emerald-900">{animal.peso_actual} kg</strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Ganancia Total</span>
              <strong className="text-base text-emerald-700">
                {animal.ganancia_total >= 0 ? '+' : ''}{animal.ganancia_total} kg
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-500 block">Última GMD</span>
              <strong className="text-base text-slate-900">+{animal.gmd_actual} kg/d</strong>
            </div>
          </div>

          {/* Semáforo Sanitario */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            {sanidad.apto_faeno ? (
              <div className="flex-1 min-w-[220px] p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-900 font-semibold">
                <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
                <span>Apto para Faeno (sin período de retiro vigente)</span>
              </div>
            ) : (
              <div className="flex-1 min-w-[220px] p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2.5 text-xs text-rose-900 font-semibold">
                <AlertTriangle size={18} className="text-rose-600 shrink-0" />
                <span>En Retiro Sanitario — Apto desde el {sanidad.fecha_apta_faeno}</span>
              </div>
            )}

            {sanidad.en_cuarentena && (
              <div className="flex-1 min-w-[220px] p-3 rounded-xl bg-orange-50 border border-orange-200 flex items-center gap-2.5 text-xs text-orange-900 font-semibold">
                <ShieldAlert size={18} className="text-orange-600 shrink-0" />
                <span>
                  En Cuarentena {sanidad.fecha_fin_cuarentena ? `hasta ${sanidad.fecha_fin_cuarentena}` : 'Activa'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Historial Reciente: Pesajes y Sanidad */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Scale size={16} className="text-emerald-600" /> Últimos Pesajes ({pesajes.length})
            </h3>
            {pesajes.length === 0 ? (
              <p className="text-xs text-slate-400">Sin pesajes registrados aún.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {pesajes.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <span className="text-slate-600 flex items-center gap-1">
                      <Calendar size={12} /> {p.fecha}
                    </span>
                    <span className="font-bold text-slate-900">{p.peso_actual} kg</span>
                    <span className="font-semibold text-emerald-700">
                      {p.gmd !== null ? `+${p.gmd} kg/d` : 'Inicial'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
              <Stethoscope size={16} className="text-rose-600" /> Historial Sanitario ({tratamientos.length})
            </h3>
            {tratamientos.length === 0 ? (
              <p className="text-xs text-slate-400">Sin tratamientos veterinarios registrados.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {tratamientos.map((t, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between font-bold text-slate-900">
                      <span>{t.diagnostico}</span>
                      <span className="text-[11px] font-normal text-slate-500">{t.fecha}</span>
                    </div>
                    <div className="text-slate-600 mt-0.5 flex items-center justify-between">
                      <span>{t.producto_nombre}</span>
                      <span className={t.en_retiro ? 'text-rose-700 font-semibold' : 'text-emerald-700 font-semibold'}>
                        {t.en_retiro ? `Retiro hasta ${t.fecha_apta_faeno}` : 'Habilitado'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Enlace al sistema completo */}
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-4 text-xs">
          <span className="text-slate-500">
            ¿Eres administrador o veterinario del establecimiento?
          </span>
          <Link
            to={`/animal/${encodeURIComponent(animal.arete)}`}
            className="inline-flex items-center gap-1.5 font-bold text-emerald-700 hover:text-emerald-800"
          >
            Abrir Expediente Completo <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}

