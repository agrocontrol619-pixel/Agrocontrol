import { useState, useEffect } from 'react';
import {
  Wheat, Calculator, DollarSign, Calendar, Clock,
  CheckCircle2, AlertTriangle, Save, RefreshCw, Layers
} from 'lucide-react';
import { feedingService, lotsService } from '../../services/api';

export default function FeedingForm({ lot, onSave, onCancel }) {
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [tipoAlimento, setTipoAlimento] = useState('BALANCEADO');
  const [animalesCount, setAnimalesCount] = useState(lot?.cantidad_animales || lot?.total_animales || 1);

  // Entradas numéricas
  const [racionPorAnimal, setRacionPorAnimal] = useState('');
  const [ofrecidoTotal, setOfrecidoTotal] = useState('');
  const [rechazoTotal, setRechazoTotal] = useState('0');
  const [unidadCosto, setUnidadCosto] = useState('KG'); // 'KG' | 'QUINTAL'
  const [costoPorKg, setCostoPorKg] = useState('');

  // Historial de últimas alimentaciones
  const [recentRecords, setRecentRecords] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Cargar historial de las últimas 5 alimentaciones del lote
  const loadRecentHistory = async () => {
    if (!lot?.id) return;
    setLoadingHistory(true);
    try {
      const res = await feedingService.getRecords({ lote: lot.id });
      const data = Array.isArray(res.data) ? res.data : (res.data?.results || []);
      setRecentRecords(data.slice(0, 5));
    } catch (err) {
      console.error('Error al cargar historial de alimentación', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadRecentHistory();
  }, [lot?.id]);

  // Si cambia la ración por animal, recalcular ofrecido total
  const handleRacionChange = (val) => {
    setRacionPorAnimal(val);
    const numRacion = parseFloat(val);
    if (!isNaN(numRacion) && numRacion > 0) {
      const total = (numRacion * animalesCount).toFixed(1);
      setOfrecidoTotal(total);
    } else {
      setOfrecidoTotal('');
    }
  };

  // Si cambia ofrecido total directamente, recalcular ración por animal
  const handleOfrecidoChange = (val) => {
    setOfrecidoTotal(val);
    const numOfrecido = parseFloat(val);
    if (!isNaN(numOfrecido) && numOfrecido > 0 && animalesCount > 0) {
      setRacionPorAnimal((numOfrecido / animalesCount).toFixed(2));
    } else {
      setRacionPorAnimal('');
    }
  };

  // Cálculos en tiempo real
  const numOfrecido = parseFloat(ofrecidoTotal) || 0;
  const numRechazo = parseFloat(rechazoTotal) || 0;
  const consumoRealTotal = Math.max(0, numOfrecido - numRechazo);
  const consumoPorAnimal = animalesCount > 0 ? (consumoRealTotal / animalesCount).toFixed(2) : '0.00';
  const rawCosto = parseFloat(costoPorKg) || 0;
  const numCostoKg = unidadCosto === 'QUINTAL' ? rawCosto / 46 : rawCosto;
  const costoTotalDia = (consumoRealTotal * numCostoKg).toFixed(2);
  const porcentajeConsumo = numOfrecido > 0 ? Math.min(100, Math.round((consumoRealTotal / numOfrecido) * 100)) : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (numOfrecido <= 0) {
      setErrorMsg('Ingresa una ración o cantidad ofrecida mayor a 0 kg.');
      return;
    }

    if (numRechazo < 0) {
      setErrorMsg('El rechazo no puede ser negativo.');
      return;
    }

    if (numRechazo > numOfrecido) {
      setErrorMsg('El rechazo no puede ser mayor a la cantidad total ofrecida.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        lote: lot.id,
        fecha,
        tipo_alimento: tipoAlimento,
        racion_por_animal: parseFloat(racionPorAnimal) || (numOfrecido / animalesCount),
        ofrecido_total: numOfrecido,
        rechazo_total: numRechazo,
        consumo_total: consumoRealTotal,
        animales_alimentados: animalesCount,
        costo_por_kg: parseFloat(numCostoKg.toFixed(2)),
      };

      await onSave(payload);
    } catch (err) {
      console.error('Error al guardar suministro', err);
      setErrorMsg(err.response?.data?.error || 'Error al guardar el registro de alimentación.');
      setSaving(false);
    }
  };

  // Badges para tipo de alimento
  const tipoColors = {
    BALANCEADO: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    MELAZA: 'bg-amber-100 text-amber-800 border-amber-200',
    SILO: 'bg-teal-100 text-teal-800 border-teal-200',
    HENO: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    OTRO: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  return (
    <div className="flex flex-col gap-5 max-w-xl mx-auto w-full">
      {/* ── BANNER RESUMEN DEL LOTE ── */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-black text-sm shadow-sm">
            <Wheat size={18} />
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
              Lote #{lot.codigo}
            </span>
            <h3 className="text-sm font-black text-emerald-950 leading-tight">
              {lot.nombre}
            </h3>
          </div>
        </div>

        <div className="text-right">
          <span className="text-lg font-black text-emerald-900">{animalesCount}</span>
          <span className="text-[10px] font-bold text-emerald-700 block">cabezas activas</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle size={15} className="shrink-0 text-rose-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* ── FORMULARIO INTELIGENTE ── */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {/* Fila 1: Fecha y Tipo de Alimento */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Fecha de Suministro *
            </label>
            <input
              type="date"
              required
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Tipo de Alimento *
            </label>
            <select
              value={tipoAlimento}
              onChange={(e) => setTipoAlimento(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
            >
              <option value="BALANCEADO">🌾 Balanceado Comercial</option>
              <option value="MELAZA">🍯 Melaza</option>
              <option value="SILO">🌿 Silo de Maíz / Pasto</option>
              <option value="HENO">🌾 Heno / Fardo</option>
              <option value="OTRO">📦 Otro Alimento / Subproducto</option>
            </select>
          </div>
        </div>

        {/* Fila 2: Ración por Animal & Ofrecido Total */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Ración por Animal (kg) *
            </label>
            <input
              type="number"
              step="0.05"
              min="0"
              required
              placeholder="Ej: 4.5"
              value={racionPorAnimal}
              onChange={(e) => handleRacionChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">
              Kg asignados a cada uno de los {animalesCount} animales
            </span>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 block mb-1">
              Ofrecido Total en Comedero (kg) *
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              placeholder="Calculado automáticamente"
              value={ofrecidoTotal}
              onChange={(e) => handleOfrecidoChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-base font-black text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50/50"
            />
            <span className="text-[10px] text-emerald-700 font-semibold mt-0.5 block">
              {racionPorAnimal ? `(= ${racionPorAnimal} kg × ${animalesCount} animales)` : 'Cálculo en vivo'}
            </span>
          </div>
        </div>

        {/* Fila 3: Costo por kg o por quintal */}
        <div className="grid grid-cols-1 gap-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="text-xs font-bold text-gray-700">
                {unidadCosto === 'QUINTAL' ? 'Costo por quintal (46 kg) (Bs)' : 'Costo por kg (Bs)'}{' '}
                <span className="text-gray-400 font-normal">(Opcional)</span>
              </label>

              <div className="inline-flex rounded-lg border border-gray-200 bg-gray-100 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setUnidadCosto('KG')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    unidadCosto === 'KG'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Por kg
                </button>
                <button
                  type="button"
                  onClick={() => setUnidadCosto('QUINTAL')}
                  className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    unidadCosto === 'QUINTAL'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Por Quintal (46 kg)
                </button>
              </div>
            </div>

            <input
              type="number"
              step="0.05"
              min="0"
              placeholder={unidadCosto === 'QUINTAL' ? 'Ej: 115.00' : 'Ej: 2.50'}
              value={costoPorKg}
              onChange={(e) => setCostoPorKg(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            />
            <span className="text-[10px] text-gray-400 mt-0.5 block">
              {unidadCosto === 'QUINTAL' && rawCosto > 0
                ? `Equivale a Bs. ${numCostoKg.toFixed(2)} / kg (1 quintal = 46 kg)`
                : 'Para calcular el costo total de esta ración'}
            </span>
          </div>
        </div>

        {/* ── TARJETA DE CÁLCULO INTELIGENTE EN TIEMPO REAL ── */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 shadow-sm flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1">
              <Calculator size={13} /> Consumo Real Calculado en Vivo
            </span>
            <span className="text-xs font-black text-emerald-900 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
              {porcentajeConsumo}% aprovechado
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="p-2 rounded-xl bg-white shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 block uppercase">Consumo Total</span>
              <span className="text-base font-black text-emerald-900">{consumoRealTotal.toFixed(1)} <span className="text-xs text-gray-500">kg</span></span>
            </div>

            <div className="p-2 rounded-xl bg-white shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 block uppercase">Por Animal</span>
              <span className="text-base font-black text-teal-800">{consumoPorAnimal} <span className="text-xs text-gray-500">kg/d</span></span>
            </div>

            <div className="p-2 rounded-xl bg-white shadow-xs">
              <span className="text-[10px] font-bold text-gray-400 block uppercase">Costo del Día</span>
              <span className="text-base font-black text-gray-900">
                {numCostoKg > 0 ? `Bs ${costoTotalDia}` : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-outline flex-1 text-xs"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary flex-1 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {saving ? <RefreshCw size={14} className="animate-spin" /> : <Save size={14} />}
            <span>Guardar Suministro</span>
          </button>
        </div>
      </form>

      {/* ── PARTE 4: HISTORIAL DE ÚLTIMAS 5 ALIMENTACIONES ── */}
      <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
            <Clock size={13} /> Últimos Suministros Registrados
          </span>
          <span className="text-[10px] text-gray-400">Lote {lot.nombre}</span>
        </div>

        {loadingHistory ? (
          <div className="py-4 text-center text-xs text-gray-400">Cargando bitácora...</div>
        ) : recentRecords.length === 0 ? (
          <div className="py-4 text-center text-xs text-gray-400 italic bg-gray-50 rounded-xl">
            Sin suministros previos para este lote.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 rounded-xl overflow-hidden border border-gray-100 bg-white">
            {recentRecords.map((r) => (
              <div key={r.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-gray-50 transition-colors">
                <div className="flex flex-col">
                  <span className="font-extrabold text-gray-900">{r.fecha}</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase border ${tipoColors[r.tipo_alimento] || 'bg-gray-100 text-gray-600'}`}>
                      {r.tipo_alimento_display || r.tipo_alimento || r.dieta_nombre || 'Ración'}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      Ofrecido: {r.ofrecido_total || r.cantidad_ofrecida} kg
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-black text-emerald-800 block text-xs">
                    {r.consumo_total} kg
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {r.consumo_por_animal ? `${parseFloat(r.consumo_por_animal).toFixed(1)} kg/cab` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
