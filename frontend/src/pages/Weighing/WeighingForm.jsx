import { useState, useEffect } from 'react';
import { animalsService } from '../../services/api';
import SubmitButton from '../../components/SubmitButton';

export default function WeighingForm({ onSave, onCancel }) {
  const [form, setForm] = useState({
    animal: '',
    fecha: new Date().toISOString().split('T')[0],
    peso_actual: '',
    meta_gmd: '1.00',
  });

  const [animals, setAnimals] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchAnimals = async () => {
      try {
        const res = await animalsService.getAll({ estado: 'ACTIVO' });
        setAnimals(res.data);
      } catch (err) {
        console.error('Error al obtener animales', err);
      }
    };
    fetchAnimals();
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.animal) errs.animal = 'Debes seleccionar un animal.';
    if (!form.fecha) errs.fecha = 'La fecha es obligatoria.';
    if (!form.peso_actual || Number(form.peso_actual) <= 0) {
      errs.peso_actual = 'El peso actual debe ser mayor a 0 kg.';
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
      ...form,
      peso_actual: parseFloat(form.peso_actual),
      meta_gmd: parseFloat(form.meta_gmd),
    });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-group">
        <label>Animal *</label>
        <select name="animal" value={form.animal} onChange={handleChange}>
          <option value="">Selecciona el animal (Arete)</option>
          {animals.map((a) => (
            <option key={a.id} value={a.id}>{a.arete} - {a.raza}</option>
          ))}
        </select>
        {errors.animal && <span className="form-error">{errors.animal}</span>}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Peso Actual (kg) *</label>
          <input type="number" step="0.01" name="peso_actual" value={form.peso_actual} onChange={handleChange} placeholder="Ej: 356" />
          {errors.peso_actual && <span className="form-error">{errors.peso_actual}</span>}
        </div>
        <div className="form-group">
          <label>Meta GMD (kg/día) *</label>
          <input type="number" step="0.01" name="meta_gmd" value={form.meta_gmd} onChange={handleChange} />
          {errors.meta_gmd && <span className="form-error">{errors.meta_gmd}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Fecha de Pesaje *</label>
        <input type="date" name="fecha" value={form.fecha} onChange={handleChange} />
        {errors.fecha && <span className="form-error">{errors.fecha}</span>}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={saving}>Cancelar</button>
        <SubmitButton
          isSubmitting={saving}
          label="Guardar Pesaje"
          loadingLabel="Guardando..."
          className="btn btn-primary"
        />
      </div>
    </form>
  );
}
