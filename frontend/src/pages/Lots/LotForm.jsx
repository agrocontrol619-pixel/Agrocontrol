import { useState, useCallback } from 'react';
import { MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import SubmitButton from '../../components/SubmitButton';
import MapDrawer from '../../components/MapDrawer';

const defaultForm = {
  codigo: '',
  nombre: '',
  corral: '',
  fecha_inicio: '',
  fecha_estimada_fin: '',
  estado: 'PLANIFICADO',
  observaciones: '',
  polygon: null,
  stocking_rate: 330,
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
    polygon: initialData.polygon || null,
    stocking_rate: initialData.stocking_rate ?? 330,
  } : defaultForm);

  const [showMapSection, setShowMapSection] = useState(false);
  const [mapAreaHa, setMapAreaHa] = useState(initialData?.area_hectares || 0);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleMapChange = useCallback(({ polygon, stocking_rate, area_hectares }) => {
    setForm((prev) => ({
      ...prev,
      polygon,
      stocking_rate: stocking_rate ?? 330,
    }));
    setMapAreaHa(area_hectares || 0);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setIsSubmitting(true);
    try {
      await onSave(form);
    } finally {
      setIsSubmitting(false);
    }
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
        <textarea name="observaciones" rows={2} value={form.observaciones} onChange={handleChange} placeholder="Notas adicionales..." />
      </div>

      {/* Geolocalización Opcional */}
      <div style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '12px', background: '#f8fafc' }}>
        <button
          type="button"
          onClick={() => setShowMapSection((v) => !v)}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            color: '#0f172a',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={16} color="#059669" />
            Geolocalización del Potrero (Opcional)
            {form.polygon && (
              <span style={{ fontSize: '0.75rem', color: '#047857', background: '#ecfdf5', padding: '2px 8px', borderRadius: '999px', border: '1px solid #a7f3d0' }}>
                {mapAreaHa > 0 ? `${mapAreaHa} ha dibujadas` : 'Terreno marcado'}
              </span>
            )}
          </span>
          {showMapSection ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showMapSection && (
          <div style={{ marginTop: '12px' }}>
            <p style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '10px' }}>
              Puedes dibujar el terreno ahora (330 cabezas/ha por defecto) o dejarlo en blanco y dibujarlo después en el detalle del lote.
            </p>
            <MapDrawer
              initialPolygon={form.polygon}
              initialStockingRate={form.stocking_rate}
              hideSaveButton
              onChange={handleMapChange}
              height="320px"
            />
          </div>
        )}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={isSubmitting}>Cancelar</button>
        <SubmitButton
          isSubmitting={isSubmitting}
          label={initialData ? 'Guardar cambios' : 'Crear Lote'}
          loadingLabel="Guardando..."
          className="btn btn-primary"
        />
      </div>
    </form>
  );
}
