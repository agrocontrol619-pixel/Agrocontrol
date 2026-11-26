import { useState, useEffect } from 'react';
import { usersService } from '../../services/api';
import {
  Users, UserPlus, Search, X, Shield, Calendar, Building2, CheckCircle2, AlertCircle
} from 'lucide-react';
import PageHeader from '../../components/PageHeader';

const roleBadgeStyle = (roleName) => {
  const r = String(roleName || '').trim().toUpperCase();
  if (r === 'ADMINISTRADOR' || r === 'ADMIN') return 'bg-purple-50 text-purple-700 border-purple-200';
  if (r === 'VETERINARIO') return 'bg-blue-50 text-blue-700 border-blue-200';
  if (r === 'GANADERO' || r === 'CLIENTE') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (r === 'COMERCIALIZADOR' || r === 'COMERCIAL') return 'bg-amber-50 text-amber-700 border-amber-200';
  return 'bg-slate-100 text-slate-700 border-slate-200';
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('TODOS');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [formData, setFormData] = useState({
    first_name: '',
    username: '',
    email: '',
    role: '',
    password: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, rolesRes] = await Promise.all([
        usersService.getAll(),
        usersService.getRoles(),
      ]);
      const uList = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data?.results || []);
      const rList = Array.isArray(rolesRes.data) ? rolesRes.data : (rolesRes.data?.results || []);
      setUsers(uList);
      setRoles(rList);
      if (rList.length > 0 && !formData.role) {
        setFormData((prev) => ({ ...prev, role: rList[0].id }));
      }
    } catch (err) {
      console.error('Error cargando usuarios:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setFormData({
      first_name: '',
      username: '',
      email: '',
      role: roles[0]?.id || '',
      password: '',
    });
    setFeedback(null);
    setModalOpen(true);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await usersService.create({
        first_name: formData.first_name,
        username: formData.username || formData.email,
        email: formData.email,
        role: formData.role ? parseInt(formData.role, 10) : null,
        password: formData.password,
        is_active: true,
      });
      setModalOpen(false);
      setFeedback({ type: 'success', text: 'Usuario creado exitosamente.' });
      fetchData();
    } catch (err) {
      const errData = err.response?.data;
      const msg = typeof errData === 'object' ? JSON.stringify(errData) : 'Error al crear el usuario.';
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSaving(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      (u.first_name || '').toLowerCase().includes(q) ||
      (u.username || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.farm_name || '').toLowerCase().includes(q);

    const uRole = String(u.role_name || '').trim().toUpperCase();
    const matchesRole = roleFilter === 'TODOS' || uRole === roleFilter;
    return matchesSearch && matchesRole;
  });

  const formatDate = (iso) => {
    if (!iso) return '--';
    return new Date(iso).toLocaleDateString('es-BO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestión de Usuarios"
        subtitle="Administra Ganaderos, Comercializadores, Veterinarios y Administradores del sistema"
        action={
          <button
            type="button"
            onClick={handleOpenCreate}
            className="btn btn-primary"
          >
            <UserPlus size={18} />
            <span>+ Nuevo Usuario</span>
          </button>
        }
      />

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="font-bold cursor-pointer">×</button>
        </div>
      )}

      {/* Barra de búsqueda y filtro por rol */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, correo, usuario o finca..."
            style={{ paddingLeft: '2.5rem' }}
            className="w-full py-2 pr-3 border border-slate-300 rounded-lg text-sm text-slate-900 focus:border-emerald-600 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {['TODOS', 'GANADERO', 'COMERCIALIZADOR', 'VETERINARIO', 'ADMINISTRADOR'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                roleFilter === r
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r === 'TODOS' ? 'Todos' : r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla Desktop + Tarjetas Móviles */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">Cargando usuarios...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users size={36} className="mx-auto text-slate-300" />
            <p className="text-sm text-slate-500 m-0">No se encontraron usuarios con esos filtros.</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th>Usuario / Nombre</th>
                    <th>Email / Acceso</th>
                    <th>Rol</th>
                    <th>Finca</th>
                    <th>Fecha de Registro</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td>
                        <div className="flex items-center gap-3">
                          {u.avatar_url ? (
                            <img
                              src={u.avatar_url}
                              alt={u.username}
                              className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                              {(u.first_name || u.username || 'U')[0].toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-slate-900">
                              {u.first_name || u.username}
                            </div>
                            <div className="text-xs text-slate-500">@{u.username}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-slate-600">{u.email || u.username}</td>
                      <td>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${roleBadgeStyle(
                            u.role_name
                          )}`}
                        >
                          <Shield size={12} />
                          {u.role_name || 'Sin rol'}
                        </span>
                      </td>
                      <td>
                        {u.farm_name ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-700">
                            <Building2 size={13} className="text-emerald-600" />
                            {u.farm_name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="text-slate-500 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={13} />
                          {formatDate(u.date_joined)}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            u.is_active
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-red-50 text-red-700 border border-red-200'
                          }`}
                        >
                          {u.is_active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Tarjetas móviles */}
            <div className="md:hidden divide-y divide-slate-200">
              {filteredUsers.map((u) => (
                <div key={u.id} className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {(u.first_name || u.username || 'U')[0].toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 truncate">
                          {u.first_name || u.username}
                        </div>
                        <div className="text-xs text-slate-500 truncate">{u.email || u.username}</div>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0 ${roleBadgeStyle(
                        u.role_name
                      )}`}
                    >
                      {u.role_name || 'Sin rol'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span>{u.farm_name ? `🏡 ${u.farm_name}` : `@${u.username}`}</span>
                    <span>{formatDate(u.date_joined)}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal: + Nuevo Usuario */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="font-sans text-lg font-bold text-slate-900 m-0">
                Crear Nuevo Usuario
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Nombre Completo *
                </label>
                <input
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  placeholder="Ej. Carlos Mendoza"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Usuario *
                </label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="Ej. cmendoza o correo"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                  Correo Electrónico *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="carlos@finca.bo"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Rol *
                  </label>
                  <select
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1">
                    Contraseña *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Mín. 6 caracteres"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-outline"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-primary"
                >
                  {saving ? 'Guardando...' : 'Crear Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
