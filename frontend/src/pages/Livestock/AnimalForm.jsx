import { useState, useEffect } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { useLots } from '../../context/LotsContext';
import SubmitButton from '../../components/SubmitButton';

const DEFAULT_RAZAS = ['Nelore', 'Red Sindhi', 'Brahman', 'Angus', 'Gyr', 'Holstein'];

const defaultForm = {
  arete: '',
  raza: 'Nelore',
  edad_meses: '',
  peso_entrada: '',
  fecha_entrada: new Date().toISOString().split('T')[0],
  origen: '',
  precio_compra: '',
  moneda: 'Bs',
  estado: 'ACTIVO',
  lote: '',
};

export default function AnimalForm({ initialData, onSave, onCancel }) {
  const { lots, refreshLots } = useLots();

  useEffect(() => {
    refreshLots();
  }, [refreshLots]);

  // Lista de razas disponibles
  const [razas, setRazas] = useState(() => {
    if (initialData?.raza && !DEFAULT_RAZAS.includes(initialData.raza)) {
      return [...DEFAULT_RAZAS, initialData.raza];
    }
    return DEFAULT_RAZAS;
  });

  const [showAddRaza, setShowAddRaza] = useState(false);
  const [nuevaRaza, setNuevaRaza] = useState('');
  const [razaError, setRazaError] = useState('');

  const [form, setForm] = useState(initialData ? {
    arete: initialData.arete || '',
    raza: initialData.raza || 'Nelore',
    edad_meses: initialData.edad_meses || '',
    peso_entrada: initialData.peso_entrada || '',
    fecha_entrada: initialData.fecha_entrada || '',
    origen: initialData.origen || '',
    precio_compra: initialData.precio_compra || '',
    moneda: initialData.moneda || 'Bs',
    estado: initialData.estado || 'ACTIVO',
    lote: initialData.lote || '',
  } : defaultForm);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.arete.trim()) errs.arete = 'El arete / ID es obligatorio.';
    if (!form.raza.trim()) errs.raza = 'La raza / cruce es obligatoria.';
    if (!form.edad_meses || Number(form.edad_meses) <= 0) errs.edad_meses = 'Edad inválida.';
    if (!form.peso_entrada || Number(form.peso_entrada) <= 0) errs.peso_entrada = 'El peso de entrada debe ser mayor a 0.';
    if (!form.fecha_entrada) errs.fecha_entrada = 'La fecha de entrada es obligatoria.';
    if (!form.precio_compra || Number(form.precio_compra) < 0) errs.precio_compra = 'El precio de compra no puede ser negativo.';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleAddRaza = (e) => {
    e.preventDefault();
    const clean = nuevaRaza.trim();
    if (!clean) {
      setRazaError('Escribe el nombre de la raza');
      return;
    }
    if (razas.some((r) => r.toLowerCase() === clean.toLowerCase())) {
      setRazaError('Esta raza ya existe en la lista');
      return;
    }
    setRazas((prev) => [...prev, clean]);
    setForm((prev) => ({ ...prev, raza: clean }));
    setNuevaRaza('');
    setRazaError('');
    setShowAddRaza(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setIsSubmitting(true);
    try {
      // Convertir campos vacíos de FK a null para DRF
      const payload = {
        ...form,
        lote: form.lote || null,
        edad_meses: parseInt(form.edad_meses, 10),
        peso_entrada: parseFloat(form.peso_entrada),
        precio_compra: parseFloat(form.precio_compra),
      };
      await onSave(payload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-row-2">
        <div className="form-group">
          <label>ID / Arete *</label>
          <input name="arete" value={form.arete} onChange={handleChange} placeholder="Ej: N-001" />
          {errors.arete && <span className="form-error">{errors.arete}</span>}
        </div>

        <div className="form-group">
          <div className="flex items-center justify-between" style={{ marginBottom: '0.25rem' }}>
            <label style={{ margin: 0 }}>Raza / Cruce *</label>
            <button
              type="button"
              onClick={() => { setShowAddRaza(!showAddRaza); setRazaError(''); }}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200"
              title="Agregar otra raza"
            >
              {showAddRaza ? <X size={13} /> : <Plus size={13} />}
              {showAddRaza ? 'Cancelar' : 'Nueva Raza'}
            </button>
          </div>

          <select name="raza" value={form.raza} onChange={handleChange}>
            <option value="">Selecciona una raza</option>
            {razas.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          {errors.raza && <span className="form-error">{errors.raza}</span>}
        </div>
      </div>

      {/* Mini formulario para registrar una nueva raza personalizada */}
      {showAddRaza && (
        <div className="p-3 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-col gap-2 my-1">
          <span className="text-xs font-bold text-emerald-900 block">Agregar Nueva Raza o Cruce:</span>
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Ej: Brangus, Senepol, Cruce F1..."
              value={nuevaRaza}
              onChange={(e) => setNuevaRaza(e.target.value)}
              className="py-1.5 px-3 text-sm flex-1"
            />
            <button
              type="button"
              onClick={handleAddRaza}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Check size={14} /> Guardar Raza
            </button>
          </div>
          {razaError && <span className="text-xs text-red-600 font-medium">{razaError}</span>}
        </div>
      )}

      <div className="form-row-2">
        <div className="form-group">
          <label>Edad aproximada (meses) *</label>
          <input
            type="number"
            inputMode="numeric"
            name="edad_meses"
            value={form.edad_meses}
            onChange={handleChange}
            placeholder="Ej: 18"
          />
          {errors.edad_meses && <span className="form-error">{errors.edad_meses}</span>}
        </div>

        <div className="form-group">
          <label>Peso de entrada (kg) *</label>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            name="peso_entrada"
            value={form.peso_entrada}
            onChange={handleChange}
            placeholder="Ej: 320"
          />
          {errors.peso_entrada && <span className="form-error">{errors.peso_entrada}</span>}
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Fecha de entrada *</label>
          <input type="date" name="fecha_entrada" value={form.fecha_entrada} onChange={handleChange} />
          {errors.fecha_entrada && <span className="form-error">{errors.fecha_entrada}</span>}
        </div>

        <div className="form-group">
          <label>Lote Asignado</label>
          <select name="lote" value={form.lote} onChange={handleChange}>
            <option value="">Sin lote asignado</option>
            {lots.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="form-group sm:col-span-1">
          <label>Precio de compra</label>
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            name="precio_compra"
            value={form.precio_compra}
            onChange={handleChange}
            placeholder="Ej: 3200"
          />
          {errors.precio_compra && <span className="form-error">{errors.precio_compra}</span>}
        </div>
        <div className="form-group">
          <label>Moneda</label>
          <select name="moneda" value={form.moneda} onChange={handleChange}>
            <option value="Bs">Bs</option>
            <option value="USD">USD</option>
          </select>
        </div>
        <div className="form-group">
          <label>Estado</label>
          <select name="estado" value={form.estado} onChange={handleChange}>
            <option value="ACTIVO">Activo</option>
            <option value="VENDIDO">Vendido</option>
            <option value="MUERTO">Muerto</option>
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Origen / Proveedor</label>
        <input name="origen" value={form.origen} onChange={handleChange} placeholder="Ej: Finca El Carmen" />
      </div>

      <div className="form-actions flex flex-col-reverse sm:flex-row gap-2.5 pt-4">
        <button type="button" className="btn btn-outline w-full sm:w-auto" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </button>
        <SubmitButton
          isSubmitting={isSubmitting}
          label={initialData ? 'Guardar cambios' : 'Registrar Animal'}
          loadingLabel="Guardando..."
          className="btn btn-primary w-full sm:w-auto"
        />
      </div>
    </form>
  );
}
