import { useState, useEffect } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { costsService, lotsService, animalsService } from '../../services/api';

export default function CostForm({
  initialCategories = [],
  initialLots = [],
  initialAnimals = [],
  onCategoryCreated,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState({
    categoria: '',
    monto: '',
    fecha: new Date().toISOString().split('T')[0],
    descripcion: '',
    associationType: 'general', // 'general', 'lote', 'animal'
    lote: '',
    animal: '',
  });

  const [categories, setCategories] = useState(initialCategories);
  const [lots, setLots] = useState(
    initialLots.filter((l) => l.estado === 'ACTIVO')
  );
  const [animals, setAnimals] = useState(
    initialAnimals.filter((a) => a.estado === 'ACTIVO' || a.status === 'ALIVE')
  );
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Estado para agregar nueva categoría en caliente
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  const loadFormData = async () => {
    const results = await Promise.allSettled([
      costsService.getCategories(),
      lotsService.getAll({ estado: 'ACTIVO' }),
      animalsService.getAll({ estado: 'ACTIVO' }),
    ]);

    if (results[0].status === 'fulfilled' && Array.isArray(results[0].value.data)) {
      setCategories(results[0].value.data);
    }
    if (results[1].status === 'fulfilled' && Array.isArray(results[1].value.data)) {
      setLots(results[1].value.data);
    }
    if (results[2].status === 'fulfilled' && Array.isArray(results[2].value.data)) {
      setAnimals(results[2].value.data);
    }
  };

  useEffect(() => {
    loadFormData();
  }, []);

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    setCreatingCat(true);
    try {
      const res = await costsService.createCategory({ nombre: newCatName.trim() });
      const created = res.data;
      setCategories((prev) => [...prev, created]);
      onCategoryCreated?.(created);
      setForm((prev) => ({ ...prev, categoria: created.id }));
      setNewCatName('');
      setShowNewCatInput(false);
    } catch (err) {
      console.error('Error al crear categoría', err);
      alert('Error al crear la categoría. Verifica que no exista una con el mismo nombre.');
    } finally {
      setCreatingCat(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.categoria) errs.categoria = 'La categoría de costo es obligatoria.';
    if (!form.monto || Number(form.monto) <= 0) errs.monto = 'El monto debe ser un número positivo.';
    if (!form.fecha) errs.fecha = 'La fecha es obligatoria.';
    if (!form.descripcion.trim()) errs.descripcion = 'La descripción es obligatoria.';
    
    if (form.associationType === 'lote' && !form.lote) {
      errs.lote = 'Debes seleccionar el lote asociado.';
    }
    if (form.associationType === 'animal' && !form.animal) {
      errs.animal = 'Debes seleccionar el animal asociado.';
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

    const payload = {
      categoria: form.categoria,
      monto: parseFloat(form.monto),
      fecha: form.fecha,
      descripcion: form.descripcion,
      lote: form.associationType === 'lote' ? form.lote : null,
      animal: form.associationType === 'animal' ? form.animal : null,
    };

    await onSave(payload);
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      <div className="form-row-2">
        <div className="form-group">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
            <label style={{ margin: 0 }}>Categoría *</label>
            <button
              type="button"
              onClick={() => setShowNewCatInput(!showNewCatInput)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-primary, #15803d)',
                fontSize: '11px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '2px',
                padding: '2px 4px',
              }}
              title="Agregar nueva categoría"
            >
              <Plus size={14} /> Nueva
            </button>
          </div>

          {showNewCatInput ? (
            <div style={{ display: 'flex', gap: '6px', marginBottom: '6px' }}>
              <input
                type="text"
                placeholder="Nombre de la categoría..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                autoFocus
                style={{ flex: 1, padding: '6px 10px', fontSize: '13px' }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCreateCategory();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleCreateCategory}
                disabled={creatingCat || !newCatName.trim()}
                style={{ padding: '6px 10px' }}
                title="Guardar categoría"
              >
                <Check size={14} />
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setShowNewCatInput(false);
                  setNewCatName('');
                }}
                style={{ padding: '6px 10px' }}
                title="Cancelar"
              >
                <X size={14} />
              </button>
            </div>
          ) : null}

          <select name="categoria" value={form.categoria} onChange={handleChange}>
            <option value="">Selecciona la categoría</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
          {errors.categoria && <span className="form-error">{errors.categoria}</span>}
        </div>

        <div className="form-group">
          <label>Monto (Bs) *</label>
          <input
            type="number"
            step="0.01"
            name="monto"
            value={form.monto}
            onChange={handleChange}
            placeholder="Ej: 1500.00"
          />
          {errors.monto && <span className="form-error">{errors.monto}</span>}
        </div>
      </div>

      <div className="form-group">
        <label>Concepto / Descripción *</label>
        <input
          name="descripcion"
          value={form.descripcion}
          onChange={handleChange}
          placeholder="Ej: Flete de transporte de ganado"
        />
        {errors.descripcion && <span className="form-error">{errors.descripcion}</span>}
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Asociar Costo A</label>
          <select name="associationType" value={form.associationType} onChange={handleChange}>
            <option value="general">Gasto General (Sin asociación)</option>
            <option value="lote">Un Lote en particular</option>
            <option value="animal">Un Animal en particular</option>
          </select>
        </div>

        <div className="form-group">
          <label>Fecha *</label>
          <input type="date" name="fecha" value={form.fecha} onChange={handleChange} />
          {errors.fecha && <span className="form-error">{errors.fecha}</span>}
        </div>
      </div>

      {form.associationType === 'lote' && (
        <div className="form-group">
          <label>Lote Asociado *</label>
          <select name="lote" value={form.lote} onChange={handleChange}>
            <option value="">Selecciona un lote activo</option>
            {lots.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
            ))}
          </select>
          {errors.lote && <span className="form-error">{errors.lote}</span>}
        </div>
      )}

      {form.associationType === 'animal' && (
        <div className="form-group">
          <label>Animal Asociado *</label>
          <select name="animal" value={form.animal} onChange={handleChange}>
            <option value="">Selecciona el animal (Arete)</option>
            {animals.map((a) => (
              <option key={a.id} value={a.id}>{a.arete} - {a.raza}</option>
            ))}
          </select>
          {errors.animal && <span className="form-error">{errors.animal}</span>}
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : 'Registrar'}
        </button>
      </div>
    </form>
  );
}
