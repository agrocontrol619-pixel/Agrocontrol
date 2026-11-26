import { useState } from 'react';

const defaultForm = {
  codigo: '',
  nombre: '',
  corral: '',
  fecha_inicio: '',
  fecha_estimada_fin: '',
  estado: 'PLANIFICADO',
  observaciones: '',
};

export default function LotForm({ initialData, onSave, onCancel }) {
  const [form, setForm] = useState(initialData ? {
    codigo: initialData.codigo || '',
    nombre: initialData.nombre || '',
    corral: initialData.corral || '',
    fecha_inicio: initialData.fecha_inicio || '',
    fecha_estimada_fin: initialData.fecha_estimada_fin || '',
    estado: initialData.estado || 'PLANIFICADO',
    observaciones: initialData.observaciones || '',
  } : defaultForm);

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.codigo.trim()) errs.codigo = 'El código es obligatorio.';
    if (!form.nombre.trim()) errs.nombre = 'El nombre es obligatorio.';
    if (form.fecha_inicio && form.fecha_estimada_fin && form.fecha_inicio > form.fecha_estimada_fin) {
      errs.fecha_estimada_fin = 'La fecha estimada debe ser posterior al inicio.';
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
    await onSave(form);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-row-2">
        <div className="form-group">
          <label>Código *</label>
          <input name="codigo" value={form.codigo} onChange={handleChange} placeholder="Ej: LOTE-A" />
          {errors.codigo && <span className="form-error">{errors.codigo}</span>}
        </div>
        <div className="form-group">
          <label>Nombre *</label>
          <input name="nombre" value={form.nombre} onChange={handleChange} placeholder="Ej: Primer ciclo 2026" />
          {errors.nombre && <span className="form-error">{errors.nombre}</span>}
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Corral</label>
          <input name="corral" value={form.corral} onChange={handleChange} placeholder="Ej: Corral 3" />
        </div>
        <div className="form-group">
          <label>Estado</label>
          <select name="estado" value={form.estado} onChange={handleChange}>
            <option value="PLANIFICADO">Planificado</option>
            <option value="ACTIVO">Activo</option>
            <option value="FINALIZADO">Finalizado</option>
            <option value="CERRADO">Cerrado</option>
          </select>
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Fecha de inicio</label>
          <input type="date" name="fecha_inicio" value={form.fecha_inicio} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Fecha estimada de finalización</label>
          <input type="date" name="fecha_estimada_fin" value={form.fecha_estimada_fin} onChange={handleChange} />
          {errors.fecha_estimada_fin && <span className="form-error">{errors.fecha_estimada_fin}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Observaciones</label>
        <textarea name="observaciones" rows={3} value={form.observaciones} onChange={handleChange} placeholder="Notas adicionales..." />
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : (initialData ? 'Guardar cambios' : 'Crear Lote')}
        </button>
      </div>
    </form>
  );
}
