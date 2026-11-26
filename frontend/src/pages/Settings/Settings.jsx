import { useState } from 'react';
import { Settings as SettingsIcon, User, Lock, Bell, Database, Save, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Settings.css';

export default function Settings() {
  const { user } = useAuth();
  
  const [username, setUsername] = useState(user?.username || 'admin');
  const [email, setEmail] = useState('admin@agrocontrol.bo');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Preferencias del sistema
  const [weightUnit, setWeightUnit] = useState('kg');
  const [currency, setCurrency] = useState('Bs');
  const [targetGMD, setTargetGMD] = useState('1.20');
  const [withdrawalAlerts, setWithdrawalAlerts] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(false);

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="settings-container">
      {/* Header */}
      <div className="settings-header">
        <div>
          <h1 className="page-title">Configuración del Sistema</h1>
          <p className="page-subtitle">Ajustes de cuenta, parámetros productivos y preferencias</p>
        </div>
      </div>

      {savedSuccess && (
        <div className="alert-banner success-banner">
          <CheckCircle size={18} /> Configuración guardada correctamente.
        </div>
      )}

      <div className="settings-grid">
        {/* Perfil de Usuario */}
        <div className="settings-card glass-card">
          <div className="card-header">
            <h3><User size={18} /> Perfil de Usuario</h3>
          </div>
          <form onSubmit={handleSaveSettings} className="settings-form">
            <div className="form-group">
              <label>Nombre de Usuario</label>
              <input 
                type="text" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Correo Electrónico</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
              />
            </div>
            <div className="form-group">
              <label>Rol de Usuario</label>

              <input type="text" value="Administrador General" disabled className="disabled-input" />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={16} /> Guardar Perfil
            </button>
          </form>
        </div>

        {/* Seguridad / Contraseña */}
        <div className="settings-card glass-card">
          <div className="card-header">
            <h3><Lock size={18} /> Seguridad y Contraseña</h3>
          </div>
          <form onSubmit={handleSaveSettings} className="settings-form">
            <div className="form-group">
              <label>Contraseña Actual</label>
              <input 
                type="password" 
                placeholder="••••••••" 
                value={currentPassword} 
                onChange={e => setCurrentPassword(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Nueva Contraseña</label>
              <input 
                type="password" 
                placeholder="Nueva contraseña" 
                value={newPassword} 
                onChange={e => setNewPassword(e.target.value)} 
              />
            </div>
            <div className="form-group">
              <label>Confirmar Nueva Contraseña</label>
              <input 
                type="password" 
                placeholder="Confirmar contraseña" 
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)} 
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm">
              <Lock size={16} /> Actualizar Contraseña
            </button>
          </form>
        </div>

        {/* Parámetros de Operación Ganadera */}
        <div className="settings-card glass-card">
          <div className="card-header">
            <h3><SettingsIcon size={18} /> Parámetros Operativos</h3>
          </div>
          <form onSubmit={handleSaveSettings} className="settings-form">
            <div className="form-row">
              <div className="form-group">
                <label>Unidad de Peso</label>
                <select value={weightUnit} onChange={e => setWeightUnit(e.target.value)}>
                  <option value="kg">Kilogramos (kg)</option>
                  <option value="lbs">Libras (lbs)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Moneda de Costos</label>
                <select value={currency} onChange={e => setCurrency(e.target.value)}>
                  <option value="Bs">Bolivianos (Bs)</option>
                  <option value="USD">Dólares (USD)</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Meta de GMD por Defecto (kg/día)</label>
              <input 
                type="number" 
                step="0.05" 
                value={targetGMD} 
                onChange={e => setTargetGMD(e.target.value)} 
              />
            </div>

            <button type="submit" className="btn btn-primary btn-sm">
              <Save size={16} /> Guardar Parámetros
            </button>
          </form>
        </div>

        {/* Notificaciones y Sistema */}
        <div className="settings-card glass-card">
          <div className="card-header">
            <h3><Bell size={18} /> Notificaciones & Sistema</h3>
          </div>
          <div className="settings-form">
            <div className="form-checkbox">
              <input 
                type="checkbox" 
                id="alert-faeno" 
                checked={withdrawalAlerts} 
                onChange={e => setWithdrawalAlerts(e.target.checked)} 
              />
              <label htmlFor="alert-faeno">Alertas automáticas para periodo de retiro sanitario (faeno)</label>
            </div>

            <div className="form-checkbox">
              <input 
                type="checkbox" 
                id="email-notif" 
                checked={emailNotifications} 
                onChange={e => setEmailNotifications(e.target.checked)} 
              />
              <label htmlFor="email-notif">Enviar reportes semanales por correo electrónico</label>
            </div>

            <hr style={{ margin: '16px 0', borderColor: '#e5e7eb' }} />

            <div className="system-info">
              <p><Database size={16} /> <strong>Base de datos:</strong> SQLite3 (Local)</p>
              <p><strong>Versión del Sistema:</strong> AgroControl v1.0.0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
