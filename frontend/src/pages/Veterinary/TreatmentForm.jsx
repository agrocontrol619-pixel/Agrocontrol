import { useState, useEffect, useMemo } from 'react';
import { Plus, Check, X, Search } from 'lucide-react';
import { veterinaryService, animalsService, lotsService } from '../../services/api';

export default function TreatmentForm({ onSave, onCancel }) {
  const [form, setForm] = useState({
    animal: '',
    producto: '',
    fecha: new Date().toISOString().split('T')[0],
    sintomatologia: '',
    diagnostico: '',
    dosis: '',
    via_administracion: 'Intramuscular',
    costo_tratamiento: '',
    duracion_dias: '',
    observaciones: '',
    en_cuarentena: false,
    dias_cuarentena: 14,
  });

  const [animals, setAnimals] = useState([]);
  const [lots, setLots] = useState([]);
  const [selectedLot, setSelectedLot] = useState('');
  const [areteSearch, setAreteSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Estado para creación rápida de medicamento
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProduct, setNewProduct] = useState({
    nombre: '',
    principio_activo: '',
    dias_retiro: 0,
    costo_unitario: '',
  });
  const [savingProduct, setSavingProduct] = useState(false);
  const [productError, setProductError] = useState('');

  const loadData = async () => {
    try {
      const [animalsRes, productsRes, lotsRes] = await Promise.all([
        animalsService.getAll({ estado: 'ACTIVO' }),
        veterinaryService.getProducts(),
        lotsService.getAll(),
      ]);
      setAnimals(animalsRes.data || []);
      setProducts(productsRes.data || []);
      setLots(lotsRes.data || []);
    } catch (err) {
      console.error('Error al cargar datos sanitarios', err);
    }
  };

  const filteredAnimals = useMemo(() => {
    return animals.filter((a) => {
      const lotId = a.lote?.id || a.lote;
      if (selectedLot && String(lotId) !== String(selectedLot)) return false;
      if (areteSearch.trim()) {
        const q = areteSearch.trim().toLowerCase();
        const arete = String(a.arete || '').toLowerCase();
        const raza = String(a.raza || '').toLowerCase();
        if (!arete.includes(q) && !raza.includes(q)) return false;
      }
      return true;
    });
  }, [animals, selectedLot, areteSearch]);

  useEffect(() => {
    loadData();
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.animal) errs.animal = 'Debes seleccionar un animal.';
    if (!form.producto) errs.producto = 'Debes seleccionar un producto farmacéutico.';
    if (!form.fecha) errs.fecha = 'La fecha es obligatoria.';
    if (!form.diagnostico.trim()) errs.diagnostico = 'El diagnóstico clínico es obligatorio.';
    if (!form.dosis.trim()) errs.dosis = 'La dosis es obligatoria (ej: 10ml).';
    if (!form.costo_tratamiento || Number(form.costo_tratamiento) < 0) {
      errs.costo_tratamiento = 'El costo debe ser mayor o igual a 0.';
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      // Si selecciona producto y no tiene costo definido aún, autollenar con costo unitario del producto
      if (name === 'producto' && value) {
        const prod = products.find((p) => String(p.id) === String(value));
        if (prod && !prev.costo_tratamiento && prod.costo_unitario > 0) {
          updated.costo_tratamiento = prod.costo_unitario;
        }
      }
      return updated;
    });
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.nombre.trim()) {
      setProductError('El nombre del medicamento es obligatorio');
      return;
    }
    setSavingProduct(true);
    setProductError('');
    try {
      const res = await veterinaryService.createProduct({
        nombre: newProduct.nombre.trim(),
        principio_activo: newProduct.principio_activo.trim(),
        dias_retiro: parseInt(newProduct.dias_retiro, 10) || 0,
        costo_unitario: parseFloat(newProduct.costo_unitario) || 0,
      });
      // Agregar producto a la lista y seleccionarlo automáticamente
      setProducts((prev) => [...prev, res.data]);
      setForm((prev) => ({
        ...prev,
        producto: res.data.id,
        costo_tratamiento: prev.costo_tratamiento || res.data.costo_unitario || '',
      }));
      setShowNewProduct(false);
      setNewProduct({ nombre: '', principio_activo: '', dias_retiro: 0, costo_unitario: '' });
    } catch (err) {
      console.error('Error al crear medicamento', err);
      setProductError('Error al guardar el medicamento. Puede que el nombre ya exista.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    let fechaFinCuarentena = null;
    if (form.en_cuarentena) {
      const base = new Date(form.fecha + 'T00:00:00');
      const dias = Math.max(1, parseInt(form.dias_cuarentena, 10) || 14);
      base.setDate(base.getDate() + dias);
      fechaFinCuarentena = base.toISOString().split('T')[0];
    }
    const { dias_cuarentena, ...restForm } = form;
    await onSave({
      ...restForm,
      duracion_dias: form.duracion_dias ? parseInt(form.duracion_dias, 10) : null,
      costo_tratamiento: parseFloat(form.costo_tratamiento),
      fecha_fin_cuarentena: fechaFinCuarentena,
    });
    setSaving(false);
  };

  return (
    <form onSubmit={handleSubmit} className="form-grid">
      {/* Filtro rápido por Lote y Buscador de Arete */}
      <div className="form-row-2" style={{ background: '#f8fafc', padding: '10px 12px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label>Filtrar por Lote (opcional)</label>
          <select
            value={selectedLot}
            onChange={(e) => {
              setSelectedLot(e.target.value);
              setForm((prev) => ({ ...prev, animal: '' }));
            }}
          >
            <option value="">Todos los lotes ({animals.length} animales)</option>
            {lots.map((l) => (
              <option key={l.id} value={l.id}>{l.nombre} ({l.codigo})</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label>Buscar Arete en el lote</label>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Ej: N-001, A-014..."
              value={areteSearch}
              onChange={(e) => setAreteSearch(e.target.value)}
              style={{ paddingLeft: '30px', width: '100%' }}
            />
          </div>
        </div>
      </div>

      <div className="form-row-2">
        <div className="form-group">
          <label>Animal * ({filteredAnimals.length} disponibles)</label>
          <select name="animal" value={form.animal} onChange={handleChange}>
            <option value="">Selecciona el animal afectado</option>
            {filteredAnimals.map((a) => (
              <option key={a.id} value={a.id}>{a.arete} - {a.raza}</option>
            ))}
          </select>
          {errors.animal && <span className="form-error">{errors.animal}</span>}
        </div>

        <div className="form-group">
          <div className="flex items-center justify-between" style={{ marginBottom: '0.25rem' }}>
            <label style={{ margin: 0 }}>Medicamento / Fármaco *</label>
            <button
              type="button"
              onClick={() => setShowNewProduct(!showNewProduct)}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200"
            >
              {showNewProduct ? <X size={13} /> : <Plus size={13} />}
              {showNewProduct ? 'Cancelar' : 'Nuevo Fármaco'}
            </button>
          </div>

          <select name="producto" value={form.producto} onChange={handleChange}>
            <option value="">Selecciona el producto aplicado</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} ({p.dias_retiro} días retiro) {p.costo_unitario > 0 ? `- Bs ${p.costo_unitario}` : ''}
              </option>
            ))}
          </select>
          {errors.producto && <span className="form-error">{errors.producto}</span>}
        </div>
      </div>

      {/* Mini formulario para registrar un nuevo medicamento si no existe */}
      {showNewProduct && (
        <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex flex-col gap-2.5 my-1">
          <span className="text-xs font-bold text-emerald-900 block">Registrar Nuevo Medicamento / Vacuna:</span>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Nombre *</label>
              <input
                type="text"
                placeholder="Ej: Baytril 10%"
                value={newProduct.nombre}
                onChange={(e) => setNewProduct({ ...newProduct, nombre: e.target.value })}
                className="py-1.5 px-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Principio Activo</label>
              <input
                type="text"
                placeholder="Ej: Enrofloxacina"
                value={newProduct.principio_activo}
                onChange={(e) => setNewProduct({ ...newProduct, principio_activo: e.target.value })}
                className="py-1.5 px-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Días Retiro</label>
              <input
                type="number"
                min="0"
                placeholder="Ej: 28"
                value={newProduct.dias_retiro}
                onChange={(e) => setNewProduct({ ...newProduct, dias_retiro: e.target.value })}
                className="py-1.5 px-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-gray-700">Costo Unitario (Bs)</label>
              <input
                type="number"
                step="0.01"
                placeholder="Ej: 45.00"
                value={newProduct.costo_unitario}
                onChange={(e) => setNewProduct({ ...newProduct, costo_unitario: e.target.value })}
                className="py-1.5 px-2 text-xs"
              />
            </div>
          </div>

          {productError && <span className="text-xs text-red-600 font-medium">{productError}</span>}

          <div className="flex justify-end gap-2 mt-1">
            <button
              type="button"
              disabled={savingProduct}
              onClick={handleCreateProduct}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Check size={14} /> {savingProduct ? 'Guardando...' : 'Guardar y Usar'}
            </button>
          </div>
        </div>
      )}

      <div className="form-row-2">
        <div className="form-group">
          <label>Diagnóstico clínico *</label>
          <input name="diagnostico" value={form.diagnostico} onChange={handleChange} placeholder="Ej: Neumonía bovina" />
          {errors.diagnostico && <span className="form-error">{errors.diagnostico}</span>}
        </div>
        <div className="form-group">
          <label>Sintomatología</label>
          <input name="sintomatologia" value={form.sintomatologia} onChange={handleChange} placeholder="Ej: Fiebre y secreción nasal" />
        </div>
      </div>

      <div className="form-row-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label>Dosis *</label>
          <input name="dosis" value={form.dosis} onChange={handleChange} placeholder="Ej: 15 ml" />
          {errors.dosis && <span className="form-error">{errors.dosis}</span>}
        </div>
        <div className="form-group">
          <label>Vía de Administración</label>
          <select name="via_administracion" value={form.via_administracion} onChange={handleChange}>
            <option value="Intramuscular">Intramuscular</option>
            <option value="Subcutánea">Subcutánea</option>
            <option value="Oral">Oral</option>
            <option value="Tópica">Tópica</option>
            <option value="Intravenosa">Intravenosa</option>
          </select>
        </div>
        <div className="form-group">
          <label>Costo del tratamiento (Bs) *</label>
          <input type="number" step="0.01" name="costo_tratamiento" value={form.costo_tratamiento} onChange={handleChange} placeholder="Ej: 85.00" />
          {errors.costo_tratamiento && <span className="form-error">{errors.costo_tratamiento}</span>}
        </div>
      </div>

      <div className="form-row-3" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
        <div className="form-group">
          <label>Fecha de Aplicación *</label>
          <input type="date" name="fecha" value={form.fecha} onChange={handleChange} />
          {errors.fecha && <span className="form-error">{errors.fecha}</span>}
        </div>
        <div className="form-group">
          <label>Duración Tratamiento (días)</label>
          <input
            type="number"
            min="1"
            max="120"
            name="duracion_dias"
            value={form.duracion_dias}
            onChange={handleChange}
            placeholder="Ej: 5 días"
          />
          {form.duracion_dias > 0 && form.fecha && (
            <span style={{ fontSize: '11px', color: '#047857', fontWeight: 600 }}>
              Finaliza el {(() => {
                const d = new Date(form.fecha + 'T00:00:00');
                d.setDate(d.getDate() + parseInt(form.duracion_dias, 10));
                return d.toISOString().split('T')[0];
              })()}
            </span>
          )}
        </div>
        <div className="form-group">
          <label>Notas / Observaciones</label>
          <input name="observaciones" value={form.observaciones} onChange={handleChange} placeholder="Evolución clínica o aislamiento..." />
        </div>
      </div>

      {/* Opción de Cuarentena */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '10px 12px',
          borderRadius: '10px',
          border: form.en_cuarentena ? '1px solid #fdba74' : '1px solid #e2e8f0',
          background: form.en_cuarentena ? '#fff7ed' : '#f8fafc',
        }}
      >
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0, cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>
          <input
            type="checkbox"
            checked={form.en_cuarentena}
            onChange={(e) => setForm((prev) => ({ ...prev, en_cuarentena: e.target.checked }))}
            style={{ width: '16px', height: '16px', accentColor: '#ea580c' }}
          />
          Aislar en Cuarentena (síntomas contagiosos / brote)
        </label>

        {form.en_cuarentena && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', fontWeight: 600, color: '#c2410c' }}>
            <span>Días:</span>
            <input
              type="number"
              min="1"
              max="90"
              value={form.dias_cuarentena}
              onChange={(e) => setForm((prev) => ({ ...prev, dias_cuarentena: e.target.value }))}
              style={{ width: '64px', padding: '4px 8px', borderRadius: '6px', border: '1px solid #fdba74', background: '#ffffff' }}
            />
          </div>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Registrando...' : 'Registrar'}
        </button>
      </div>
    </form>
  );
}
