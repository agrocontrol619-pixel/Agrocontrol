import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Beef, Layers, Scale, Salad,
  Stethoscope, DollarSign, FileText, Settings, LogOut,
  ScanLine, ShoppingBag, Store, Tag, AlertTriangle, Users
} from 'lucide-react';
import ScannerModal from '../components/ScannerModal';
import MobileBottomNav from '../components/MobileBottomNav';
import './DashboardLayout.css';

// Menú completo para Administradores y Equipo Operativo
const adminNavItems = [
  { to: '/dashboard',     icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/livestock',     icon: <Beef size={20} />,            label: 'Padrón de Ganado' },
  { to: '/lots',          icon: <Layers size={20} />,          label: 'Lotes' },
  { to: '/weighing',      icon: <Scale size={20} />,           label: 'Pesajes' },
  { to: '/feeding',       icon: <Salad size={20} />,           label: 'Alimentación' },
  { to: '/veterinary',    icon: <Stethoscope size={20} />,     label: 'Sanidad' },
  { to: '/costs',         icon: <DollarSign size={20} />,      label: 'Costos' },
  { to: '/cattle-offers', icon: <ShoppingBag size={20} />,     label: 'Ofertas de Ganado' },
  { to: '/reports',       icon: <FileText size={20} />,        label: 'Reportes' },
  { to: '/users',         icon: <Users size={20} />,           label: 'Usuarios', adminOnly: true },
  { to: '/settings',      icon: <Settings size={20} />,        label: 'Configuración' },
];

// Menú exclusivo para el Comercializador (Bolsa Ganadera)
const comercialNavItems = [
  { to: '/dashboard-comercial', icon: <LayoutDashboard size={20} />, label: 'Dashboard Comercial' },
  { to: '/mis-ofertas',         icon: <Tag size={20} />,             label: 'Mis Ofertas' },
  { to: '/marketplace',         icon: <Store size={20} />,           label: 'Marketplace' },
];

export default function DashboardLayout({ children }) {
  const { user, logout, isComercializador, isAdmin, isGanadero } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showScanner, setShowScanner] = useState(false);

  // Seleccionar los ítems de navegación según el rol
  const navItems = isComercializador
    ? comercialNavItems
    : adminNavItems.filter((item) => !item.adminOnly || isAdmin);
  const userRoleLabel = isComercializador
    ? 'Comercializador'
    : isGanadero
      ? (user?.farm_name ? `Ganadero · ${user.farm_name}` : 'Ganadero')
      : (user?.role || 'Administrador');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-layout">

      {/* ── SIDEBAR: Solo visible en pantallas >= 1024px ── */}
      <aside className="app-sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xl shadow-sm">
            🐂
          </div>
          <div className="flex flex-col">
            <span className="sidebar-logo-text">AgroControl</span>
            {isComercializador ? (
              <span className="text-[10px] font-sans font-bold tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded inline-block uppercase w-fit">
                Comercial
              </span>
            ) : (
              <span className="text-[10px] font-sans font-semibold tracking-wider text-slate-400 uppercase">
                AgriTech Pro
              </span>
            )}
          </div>
        </div>

        {/* Navegación Condicional */}
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard' || item.to === '/dashboard-comercial'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer usuario */}
        <div className="sidebar-footer">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="user-avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</div>
            <div className="flex flex-col overflow-hidden">
              <span className="user-name" title={user?.username}>{user?.username}</span>
              <span className="user-role">{userRoleLabel}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Cerrar sesión">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* ── CONTENIDO PRINCIPAL ── */}
      <div className="app-main-wrapper">

        {/* Topbar móvil (<1024px) */}
        <header className="mobile-topbar">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-lg shadow-sm">
              🐂
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-sans text-base font-bold text-slate-900 leading-none">AgroControl</span>
              <span className="text-[11px] text-slate-500 font-medium font-sans">
                {isComercializador ? 'Bolsa Ganadera' : 'Engorde Bovino'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Botón Escanear QR solo para administradores/operadores de campo */}
            {!isComercializador && (
              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm active:scale-95 transition-all cursor-pointer"
                title="Escanear Caravana QR"
              >
                <ScanLine size={16} />
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-red-50 text-red-600 transition-colors shadow-sm"
              title="Cerrar sesión"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Topbar escritorio (>=1024px) */}
        <header className="desktop-topbar">
          <div className="flex items-center gap-3">
            {!isComercializador && (
              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
                title="Escanear Caravana con la Cámara"
              >
                <ScanLine size={15} />
                <span>Escanear QR</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 font-sans">
              Bienvenido, <strong className="font-semibold text-slate-900">{user?.username}</strong>
            </span>
          </div>
        </header>

        {/* Banner de Acceso Denegado si hubo intento de entrar a ruta prohibida */}
        {location.state?.accessDenied && (
          <div className="m-4 p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-amber-900 text-sm shadow-sm">
            <AlertTriangle size={18} className="text-amber-600 shrink-0" />
            <div>
              <strong>Acceso restringido:</strong> No tienes permisos para acceder a ese módulo de producción ganadera.
            </div>
          </div>
        )}

        {/* Vistas Hijas */}
        <main className="app-main-content">
          {children}
        </main>
      </div>

      {/* Navegación Móvil Inferior */}
      <MobileBottomNav onOpenScanner={() => setShowScanner(true)} />

      {/* Modal de Escáner QR */}
      {!isComercializador && (
        <ScannerModal
          isOpen={showScanner}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
