import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Beef, Layers, Scale, Salad,
  Stethoscope, DollarSign, FileText, Settings, LogOut,
  ScanLine, Menu, X, ChevronRight, ShoppingBag, Tag, Store, Pill
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './MobileBottomNav.css';

const allModules = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard',   color: '#1b4332' },
  { to: '/livestock',  icon: Beef,            label: 'Ganado',      color: '#2d6a4f' },
  { to: '/lots',       icon: Layers,          label: 'Lotes',       color: '#2563eb' },
  { to: '/weighing',   icon: Scale,           label: 'Pesajes',     color: '#d97706' },
  { to: '/feeding',    icon: Salad,           label: 'Alimento',    color: '#7c3aed' },
  { to: '/veterinary', icon: Stethoscope,     label: 'Sanidad',     color: '#e11d48' },
  { to: '/costs',      icon: DollarSign,      label: 'Costos',      color: '#ca8a04' },
  { to: '/cattle-offers', icon: ShoppingBag,  label: 'Ofertas',     color: '#0f3e17' },
  { to: '/reports',    icon: FileText,        label: 'Reportes',    color: '#0284c7' },
  { to: '/settings',   icon: Settings,        label: 'Ajustes',     color: '#475569' },
];

export default function MobileBottomNav({ onOpenScanner }) {
  const [showDrawer, setShowDrawer] = useState(false);
  const { user, logout, isComercializador, isVeterinario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    setShowDrawer(false);
    logout();
    navigate('/login');
  };

  const handleNavigate = (path) => {
    setShowDrawer(false);
    navigate(path);
  };

  // Barra móvil simplificada para Veterinario
  if (isVeterinario) {
    return (
      <nav className="mobile-bottom-nav">
        <NavLink
          to="/dashboard-veterinario"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <LayoutDashboard size={20} />
          </div>
          <span>Médico</span>
        </NavLink>

        <NavLink
          to="/livestock"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Beef size={20} />
          </div>
          <span>Ganado</span>
        </NavLink>

        <NavLink
          to="/veterinary"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Stethoscope size={20} />
          </div>
          <span>Sanidad</span>
        </NavLink>

        <NavLink
          to="/inventario-medico"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Pill size={20} />
          </div>
          <span>Fármacos</span>
        </NavLink>
      </nav>
    );
  }

  // Barra móvil simplificada para Comercializador
  if (isComercializador) {
    return (
      <nav className="mobile-bottom-nav">
        <NavLink
          to="/dashboard-comercial"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <LayoutDashboard size={20} />
          </div>
          <span>Inicio</span>
        </NavLink>

        <NavLink
          to="/mis-ofertas"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Tag size={20} />
          </div>
          <span>Mis Ofertas</span>
        </NavLink>

        <NavLink
          to="/marketplace"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Store size={20} />
          </div>
          <span>Mercado</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="mobile-nav-btn"
        >
          <div className="mobile-nav-icon-wrap text-red-600">
            <LogOut size={20} />
          </div>
          <span className="text-red-600">Salir</span>
        </button>
      </nav>
    );
  }

  return (
    <>
      {/* ── BARRA INFERIOR FIJA MÓVIL ── */}
      <nav className="mobile-bottom-nav">
        {/* 1. Dashboard */}
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <LayoutDashboard size={20} />
          </div>
          <span className="mobile-nav-label">Panel</span>
        </NavLink>

        {/* 2. Padrón de Ganado */}
        <NavLink
          to="/livestock"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Beef size={20} />
          </div>
          <span className="mobile-nav-label">Ganado</span>
        </NavLink>

        {/* 3. Botón Central Escáner QR */}
        <button
          type="button"
          onClick={onOpenScanner}
          className="mobile-nav-scan-btn"
          title="Escanear Caravana QR"
        >
          <div className="mobile-nav-scan-circle">
            <ScanLine size={24} />
          </div>
          <span className="mobile-nav-scan-label">Escanear</span>
        </button>

        {/* 4. Lotes */}
        <NavLink
          to="/lots"
          className={({ isActive }) => `mobile-nav-btn ${isActive ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Layers size={20} />
          </div>
          <span className="mobile-nav-label">Lotes</span>
        </NavLink>

        {/* 5. Menú / Más */}
        <button
          type="button"
          onClick={() => setShowDrawer(true)}
          className={`mobile-nav-btn ${showDrawer ? 'active' : ''}`}
        >
          <div className="mobile-nav-icon-wrap">
            <Menu size={20} />
          </div>
          <span className="mobile-nav-label">Más</span>
        </button>
      </nav>

      {/* ── DRAWER / MODAL TIPO BOTTOM SHEET PARA "MÁS MÓDULOS" ── */}
      {showDrawer && (
        <div className="mobile-drawer-overlay" onClick={() => setShowDrawer(false)}>
          <div className="mobile-drawer-sheet" onClick={(e) => e.stopPropagation()}>
            {/* Tirador tipo iOS */}
            <div className="mobile-drawer-handle" />

            <div className="mobile-drawer-header">
              <div>
                <h3 className="mobile-drawer-title">Todos los Módulos</h3>
                <span className="text-xs text-gray-500 font-medium">AgroControl Confinamiento</span>
              </div>
              <button
                type="button"
                onClick={() => setShowDrawer(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-800"
              >
                <X size={18} />
              </button>
            </div>

            {/* Grid 3 columnas de todos los módulos */}
            <div className="mobile-drawer-grid">
              {allModules.map((item) => {
                const IconComponent = item.icon;
                const isActive = location.pathname.startsWith(item.to);
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => handleNavigate(item.to)}
                    className={`mobile-drawer-item ${isActive ? 'active' : ''}`}
                  >
                    <div
                      className="mobile-drawer-icon"
                      style={{ backgroundColor: item.color }}
                    >
                      <IconComponent size={20} />
                    </div>
                    <span className="mobile-drawer-name">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Footer de Usuario y Salir */}
            <div className="mobile-drawer-footer">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-9 h-9 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {user?.username?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="flex flex-col overflow-hidden leading-tight">
                  <span className="text-xs font-bold text-gray-800 truncate">{user?.username}</span>
                  <span className="text-[10px] text-gray-500">Administrador</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="btn btn-outline text-xs px-3 py-1.5 rounded-xl border-red-300 text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut size={14} />
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
