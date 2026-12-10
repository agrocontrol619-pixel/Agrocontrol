import { useState, useEffect } from 'react';
import { X, Wheat, Calculator, Calendar, DollarSign, Save, RefreshCw, AlertTriangle } from 'lucide-react';
import { feedingService } from '../../services/api';

/**
 * FeedingModal - Modal interactivo para registrar alimentación por lote
 * @param {boolean} isOpen - Estado de apertura del modal
 * @param {function} onClose - Función para cerrar el modal
 * @param {number|string} loteId - ID del lote
 * @param {string} loteNombre - Nombre del lote
 * @param {number} cantidadAnimales - Cantidad de animales activos en el lote
 * @param {function} onSuccess - Callback tras guardar exitosamente
 */
export default function FeedingModal({
  isOpen,
  onClose,
  loteId,
  loteNombre,
  cantidadAnimales = 1,
  onSuccess
}) {
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [tipoAlimento, setTipoAlimento] = useState('BALANCEADO');
  const [racionPorAnimal, setRacionPorAnimal] = useState('');
  const [sobranteTotal, setSobranteTotal] = useState('0');
  const [unidadCosto, setUnidadCosto] = useState('KG'); // 'KG' | 'QUINTAL'
  const [costoPorKg, setCostoPorKg] = useState('');

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Reiniciar formulario cada vez que se abre con un nuevo lote
  useEffect(() => {
    if (isOpen) {
      setFecha(new Date().toISOString().split('T')[0]);
      setTipoAlimento('BALANCEADO');
      setRacionPorAnimal('');
      setSobranteTotal('0');
      setUnidadCosto('KG');
      setCostoPorKg('');
      setErrorMsg(null);
    }
  }, [isOpen, loteId]);

  if (!isOpen) return null;

  // Número seguro de animales (mínimo 1 para evitar división por cero)
  const numAnimales = Math.max(1, parseInt(cantidadAnimales, 10) || 1);

  // ── CÁLCULOS AUTOMÁTICOS EN TIEMPO REAL ──
  const numRacion = parseFloat(racionPorAnimal) || 0;
  const numSobrante = parseFloat(sobranteTotal) || 0;
  const rawCosto = parseFloat(costoPorKg) || 0;
  const numCostoKg = unidadCosto === 'QUINTAL' ? rawCosto / 46 : rawCosto;

  // 1. Total Ofrecido = Ración por animal * cantidad de animales
  const totalOfrecido = numRacion * numAnimales;

  // 2. Consumo Real Total = Total Ofrecido - Sobrante
  const consumoRealTotal = Math.max(0, totalOfrecido - numSobrante);

  // 3. Consumo por Animal = Consumo Real Total / cantidad de animales
  const consumoPorAnimal = totalOfrecido > 0 ? (consumoRealTotal / numAnimales).toFixed(2) : '0.00';

  // 4. Costo Total del Día = Consumo Real Total * costo por kg
  const costoTotalDia = (consumoRealTotal * numCostoKg).toFixed(2);

  // Porcentaje de aprovechamiento en comedero
  const porcentajeConsumo = totalOfrecido > 0 ? Math.min(100, Math.round((consumoRealTotal / totalOfrecido) * 100)) : 0;

  // ── MANEJO DEL SUBMIT ──
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);

    if (numRacion <= 0) {
      setErrorMsg('Ingresa una ración por animal válida (mayor a 0 kg).');
      return;
    }

    if (numSobrante < 0) {
      setErrorMsg('El sobrante/rechazo no puede ser un valor negativo.');
      return;
    }

    if (numSobrante > totalOfrecido) {
      setErrorMsg(`El sobrante (${numSobrante} kg) no puede ser mayor al total ofrecido (${totalOfrecido.toFixed(1)} kg).`);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        lote: loteId,
        fecha,
        tipo_alimento: tipoAlimento,
        racion_por_animal: numRacion,
        ofrecido_total: parseFloat(totalOfrecido.toFixed(2)),
        rechazo_total: numSobrante,
        consumo_total: parseFloat(consumoRealTotal.toFixed(2)),
        animales_alimentados: numAnimales,
        costo_por_kg: parseFloat(numCostoKg.toFixed(2)),
      };

      await feedingService.createRecord(payload);
      if (onSuccess) onSuccess(payload);
      onClose();
    } catch (err) {
      console.error('Error al registrar alimentación', err);
      setErrorMsg(err.response?.data?.error || 'Error al guardar el registro en el servidor.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-lg overflow-hidden flex flex-col animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── 1. ENCABEZADO DEL MODAL ── */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-start justify-between gap-3 bg-gradient-to-r from-emerald-50/50 to-white">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                Suministro Diario
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-gray-900 tracking-tight mt-1 leading-tight">
              Registrar Alimentación — <span className="text-emerald-800">{loteNombre}</span>
            </h2>
            <p className="text-xs font-bold text-gray-500 mt-0.5">
              Animales en el lote: <strong className="text-emerald-700 font-black">{numAnimales} cabezas</strong>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-all cursor-pointer shrink-0"
            title="Cerrar ventana"
          >
            <X size={16} />
          </button>
        </div>

        {/* ── 2. CUERPO DEL FORMULARIO ── */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto max-h-[80vh]">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle size={15} className="text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Fecha y Tipo de Alimento */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Fecha de Suministro *
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
                />
              </div>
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
                <option value="BALANCEADO">🌾 Balanceado</option>
                <option value="MELAZA">🍯 Melaza</option>
                <option value="SILO">🌿 Silo</option>
                <option value="HENO">🌾 Heno</option>
                <option value="OTRO">📦 Otro Alimento</option>
              </select>
            </div>
          </div>

          {/* Ración por Animal y Sobrante */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 block mb-1">
                Ración por Animal (kg) *
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                inputMode="decimal"
                required
                placeholder="Ej: 4.5"
                value={racionPorAnimal}
                onChange={(e) => setRacionPorAnimal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white shadow-xs min-h-[44px]"
              />
              <span className="text-[10px] text-gray-400 mt-1 block">
                Kg asignados a cada uno de los {numAnimales} animales
              </span>
            </div>
          </div>

          {/* Costo por kg o por quintal opcional */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-xs font-bold text-gray-700">
                {unidadCosto === 'QUINTAL'
                  ? 'Costo por quintal (46 kg) del alimento (Bs)'
                  : 'Costo por kg del alimento (Bs)'}{' '}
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
              inputMode="decimal"
              placeholder={unidadCosto === 'QUINTAL' ? 'Ej: 115.00' : 'Ej: 2.50'}
              value={costoPorKg}
              onChange={(e) => setCostoPorKg(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50 min-h-[44px]"
            />
            {unidadCosto === 'QUINTAL' && rawCosto > 0 && (
              <span className="text-[11px] font-semibold text-emerald-700 mt-1 block">
                Equivale a Bs. {numCostoKg.toFixed(2)} por kg (1 quintal = 46 kg)
              </span>
            )}
          </div>

          {/* ── 3. CÁLCULOS AUTOMÁTICOS EN TIEMPO REAL (RECUADRO VERDE CLARO) ── */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between pb-1.5 border-b border-emerald-200/60">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                <Calculator size={14} className="text-emerald-700" />
                Cálculos en Tiempo Real
              </span>
              <span className="text-[11px] font-black text-emerald-800 bg-white px-2 py-0.5 rounded-full border border-emerald-200 shadow-2xs">
                {porcentajeConsumo}% aprovechado
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {/* Total Ofrecido */}
              <div className="p-2.5 rounded-xl bg-white shadow-2xs border border-emerald-100 flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Ofrecido</span>
                <span className="text-base sm:text-lg font-black text-emerald-950 mt-0.5">
                  {totalOfrecido.toFixed(1)} <span className="text-xs font-semibold text-emerald-700">kg</span>
                </span>
                <span className="text-[9px] text-gray-400">{numRacion} kg × {numAnimales} cab</span>
              </div>

              {/* Consumo Real Total */}
              <div className="p-2.5 rounded-xl bg-white shadow-2xs border border-emerald-100 flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Consumo Total</span>
                <span className="text-base sm:text-lg font-black text-emerald-800 mt-0.5">
                  {consumoRealTotal.toFixed(1)} <span className="text-xs font-semibold text-emerald-600">kg</span>
                </span>
                <span className="text-[9px] text-gray-400">Menos {numSobrante} kg rech.</span>
              </div>

              {/* Consumo por Animal */}
              <div className="p-2.5 rounded-xl bg-white shadow-2xs border border-emerald-100 flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Por Animal</span>
                <span className="text-base sm:text-lg font-black text-teal-700 mt-0.5">
                  {consumoPorAnimal} <span className="text-xs font-semibold text-teal-500">kg/d</span>
                </span>
                <span className="text-[9px] text-gray-400">Promedio real</span>
              </div>

              {/* Costo Total del Día */}
              <div className="p-2.5 rounded-xl bg-white shadow-2xs border border-emerald-100 flex flex-col">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Costo Día</span>
                <span className="text-base sm:text-lg font-black text-gray-900 mt-0.5">
                  {numCostoKg > 0 ? `Bs ${costoTotalDia}` : '—'}
                </span>
                <span className="text-[9px] text-gray-400">{numCostoKg > 0 ? `@ Bs ${numCostoKg}/kg` : 'Sin costo'}</span>
              </div>
            </div>
          </div>

          {/* ── 4. ACCIONES DEL FORMULARIO ── */}
          <div className="flex items-center gap-2.5 pt-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="w-1/3 min-h-[46px] py-2.5 px-3 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 active:scale-[0.98] text-gray-700 text-xs font-bold transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="w-2/3 min-h-[46px] py-2.5 px-4 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white text-xs sm:text-sm font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {saving ? <RefreshCw size={15} className="animate-spin" /> : <Save size={15} />}
              <span>{saving ? 'Guardando...' : 'Guardar Registro'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
