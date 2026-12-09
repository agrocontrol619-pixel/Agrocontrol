import { useState, useEffect } from 'react';
import { veterinaryService } from '../../services/api';
import { Pill, Plus, AlertTriangle, CheckCircle2, Calendar, X } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import SubmitButton from '../../components/SubmitButton';

export default function MedicalInventory() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    nombre: '',
    principio_activo: '',
    dias_retiro: 0,
    stock_actual: 100,
    stock_minimo: 20,
    stock_maximo: 100,
    unidad: 'ml',
    dosis_por_animal: '1 ml / 50 kg',
    fecha_vencimiento: '',
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await veterinaryService.getProducts();
      setProducts(Array.isArray(res.data) ? res.data : (res.data?.results || []));
    } catch (err) {
      console.error('Error cargando inventario médico:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await veterinaryService.createProduct({
        ...formData,
        dias_retiro: parseInt(formData.dias_retiro, 10) || 0,
        stock_actual: parseFloat(formData.stock_actual) || 0,
        stock_minimo: parseFloat(formData.stock_minimo) || 0,
        stock_maximo: parseFloat(formData.stock_maximo) || 100,
        fecha_vencimiento: formData.fecha_vencimiento || null,
      });
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      alert('No se pudo registrar el fármaco. Verifica que el nombre no esté duplicado.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventario Médico y Farmacia"
        subtitle="Control de stock, dosis recomendadas y fechas de vencimiento"
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn btn-primary"
          >
            <Plus size={18} />
            <span>+ Nuevo Fármaco</span>
          </button>
        }
      />

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando inventario médico...</div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Pill size={36} className="mx-auto text-slate-300" />
            <p className="text-sm text-slate-500 m-0">No hay productos médicos registrados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th>Fármaco / Vacuna</th>
                  <th>Dosis por Animal</th>
                  <th>Días Retiro</th>
                  <th>Vencimiento</th>
                  <th>Nivel de Stock</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {products.map((prod) => {
                  const pct = Number(prod.porcentaje_stock ?? 0);
                  const isCritical = prod.stock_critico || pct <= 20;
                  const isLow = !isCritical && pct <= 45;

                  const barColor = isCritical
                    ? 'bg-red-500'
                    : isLow
                      ? 'bg-amber-500'
                      : 'bg-emerald-600';

                  return (
                    <tr key={prod.id} className="hover:bg-slate-50">
                      <td>
                        <div className="font-bold text-slate-900">{prod.nombre}</div>
                        <div className="text-xs text-slate-500">{prod.principio_activo || '—'}</div>
                      </td>
                      <td className="text-slate-700 text-xs font-medium">{prod.dosis_por_animal || '—'}</td>
                      <td className="text-slate-700 font-semibold">{prod.dias_retiro} días</td>
                      <td className="text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} className="text-slate-400" />
                          {prod.fecha_vencimiento || 'Sin fecha'}
                        </span>
                      </td>
                      <td className="min-w-[180px]">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-slate-900">
                            {Number(prod.stock_actual)} {prod.unidad}
                          </span>
                          <span className="text-slate-500">{pct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${barColor}`}
                            style={{ width: `${Math.max(4, pct)}%` }}
                          />
                        </div>
                      </td>
                      <td>
                        {isCritical ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
                            <AlertTriangle size={12} /> Crítico
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Bajo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 size={12} /> Óptimo
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nuevo Fármaco */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-sans text-lg font-bold text-slate-900 m-0">
                Registrar Producto Médico
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej. Vacuna Clostridiosis"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Principio Activo
                  </label>
                  <input
                    type="text"
                    value={formData.principio_activo}
                    onChange={(e) => setFormData({ ...formData, principio_activo: e.target.value })}
                    placeholder="Ej. Toxoides"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Stock Actual *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.stock_actual}
                    onChange={(e) => setFormData({ ...formData, stock_actual: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Stock Máximo *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.stock_maximo}
                    onChange={(e) => setFormData({ ...formData, stock_maximo: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Unidad
                  </label>
                  <select
                    value={formData.unidad}
                    onChange={(e) => setFormData({ ...formData, unidad: e.target.value })}
                  >
                    <option value="ml">ml</option>
                    <option value="dosis">dosis</option>
                    <option value="frascos">frascos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Dosis / Animal
                  </label>
                  <input
                    type="text"
                    value={formData.dosis_por_animal}
                    onChange={(e) => setFormData({ ...formData, dosis_por_animal: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Días Retiro
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.dias_retiro}
                    onChange={(e) => setFormData({ ...formData, dias_retiro: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Vencimiento
                  </label>
                  <input
                    type="date"
                    value={formData.fecha_vencimiento}
                    onChange={(e) => setFormData({ ...formData, fecha_vencimiento: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline">
                  Cancelar
                </button>
                <SubmitButton
                  isSubmitting={isSubmitting}
                  label="Guardar Fármaco"
                  loadingLabel="Guardando..."
                />
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
