import { useState } from 'react';
import { useLots } from '../../context/LotsContext';

export default function WeighingBatchForm({ onSave, onCancel }) {
  const { lots, loading: loadingLots } = useLots();

  const [form, setForm] = useState({
    lote: '',
    fecha: new Date().toISOString().split('T')[0],
    peso_total: '',
    meta_gmd: '1.00',
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.lote) {
      errs.lote = lots.length === 0 
        ? 'Primero debes crear un lote en el módulo correspondiente.'
        : 'Debes seleccionar un lote.';
    }
    if (!form.fecha) errs.fecha = 'La fecha es obligatoria.';
    if (!form.peso_total || Number(form.peso_total) <= 0) {
      errs.peso_total = 'El peso total debe ser mayor a 0 kg.';
    }
    if (!form.meta_gmd || Number(form.meta_gmd) <= 0) {
      errs.meta_gmd = 'La meta de GMD debe ser mayor a 0.';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    await onSave({
      lote: parseInt(form.lote, 10), // Enviar ID numérico del lote
      fecha: form.fecha,
      peso_total: parseFloat(form.peso_total),
      meta_gmd: parseFloat(form.meta_gmd),
    });
    setSaving(false);
  };

  const hasLots = lots && lots.length > 0;

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group">
        <label>Lote / Corral de Engorde *</label>
        <select
          name="lote"
          value={form.lote}
          onChange={handleChange}
          disabled={loadingLots || !hasLots}
          id="select-lote-pesaje"
        >
          {!hasLots ? (
            <option value="" disabled>Primero debes crear un lote</option>
          ) : (
            <>
              <option value="">Selecciona el Lote</option>
              {lots.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre} ({l.codigo || `ID #${l.id}`})
                </option>
              ))}
            </>
          )}
        </select>
        {errors.lote && <span className="form-error">{errors.lote}</span>}
        {!hasLots && (
          <span className="form-hint" style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px' }}>
            ⚠️ No hay lotes registrados. Dirígete a "Gestión de Lotes" para crear uno primero.
          </span>
        )}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Peso Total del Lote (kg) *</label>
          <input
            type="number"
            step="0.01"
            name="peso_total"
            value={form.peso_total}
            onChange={handleChange}
            placeholder="Ej: 4500"
            disabled={!hasLots}
          />
          {errors.peso_total && <span className="form-error">{errors.peso_total}</span>}
          <span className="form-hint" style={{fontSize: '0.8rem', color: '#666', marginTop: '4px', display: 'block'}}>
            El backend distribuirá este peso promedio a cada animal activo del lote.
          </span>
        </div>
        <div className="form-group">
          <label>Meta GMD (kg/día) *</label>
          <input
            type="number"
            step="0.01"
            name="meta_gmd"
            value={form.meta_gmd}
            onChange={handleChange}
            disabled={!hasLots}
          />
          {errors.meta_gmd && <span className="form-error">{errors.meta_gmd}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Fecha de Pesaje *</label>
        <input
          type="date"
          name="fecha"
          value={form.fecha}
          onChange={handleChange}
          disabled={!hasLots}
        />
        {errors.fecha && <span className="form-error">{errors.fecha}</span>}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Cancelar
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving || !hasLots || loadingLots}
        >
          {saving ? 'Guardando...' : 'Registrar por Lote'}
        </button>
      </div>
    </form>
  );
}

