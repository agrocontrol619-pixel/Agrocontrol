import { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { notificationsService } from '../services/api';
import {
  LayoutDashboard, Beef, Layers, Scale, Salad,
  Stethoscope, DollarSign, FileText, Settings, LogOut,
  ScanLine, ShoppingBag, Store, Tag, AlertTriangle, Users,
  Pill, Bell, CheckCircle2, Info
} from 'lucide-react';
import ScannerModal from '../components/ScannerModal';
import MobileBottomNav from '../components/MobileBottomNav';
import './DashboardLayout.css';

// Menú completo para Administradores y Ganaderos
const adminNavItems = [
  { to: '/dashboard',     icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
  { to: '/livestock',     icon: <Beef size={20} />,            label: 'Padrón de Ganado' },
  { to: '/lots',          icon: <Layers size={20} />,          label: 'Lotes' },
  { to: '/weighing',      icon: <Scale size={20} />,           label: 'Pesajes' },
  { to: '/feeding',       icon: <Salad size={20} />,           label: 'Alimentación' },
  { to: '/veterinary',    icon: <Stethoscope size={20} />,     label: 'Sanidad' },
  { to: '/costs',         icon: <DollarSign size={20} />,      label: 'Costos' },
  { to: '/cattle-offers', icon: <ShoppingBag size={20} />,     label: 'Ofertas de Ganado', adminOnly: true },
  { to: '/reports',       icon: <FileText size={20} />,        label: 'Reportes' },
  { to: '/users',         icon: <Users size={20} />,           label: 'Usuarios', adminOnly: true },
  { to: '/settings',      icon: <Settings size={20} />,        label: 'Configuración', adminOnly: true },
];

// Menú exclusivo para el Veterinario (Entorno Clínico)
const vetNavItems = [
  { to: '/dashboard-veterinario', icon: <LayoutDashboard size={20} />, label: 'Dashboard Médico' },
  { to: '/livestock',             icon: <Beef size={20} />,            label: 'Padrón de Ganado' },
  { to: '/veterinary',            icon: <Stethoscope size={20} />,     label: 'Sanidad' },
  { to: '/inventario-medico',     icon: <Pill size={20} />,            label: 'Inventario Médico' },
];

// Menú exclusivo para el Comercializador (Bolsa Ganadera)
const comercialNavItems = [
  { to: '/dashboard-comercial', icon: <LayoutDashboard size={20} />, label: 'Dashboard Comercial' },
  { to: '/mis-ofertas',         icon: <Tag size={20} />,             label: 'Mis Ofertas' },
  { to: '/marketplace',         icon: <Store size={20} />,           label: 'Marketplace' },
];

export default function DashboardLayout({ children }) {
  const { user, logout, isComercializador, isAdmin, isGanadero, isVeterinario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showScanner, setShowScanner] = useState(false);

  // Estado de notificaciones en Topbar
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!isComercializador) {
      notificationsService.getAll()
        .then((res) => {
          setNotifications(res.data?.notifications || []);
        })
        .catch(() => {});
    }
  }, [isComercializador, location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllAsRead = () => {
    setReadIds(notifications.map((n) => n.id));
  };

  // Seleccionar los ítems de navegación según el rol
  const navItems = isComercializador
    ? comercialNavItems
    : isVeterinario
      ? vetNavItems
      : adminNavItems.filter((item) => !item.adminOnly || isAdmin);

  const userRoleLabel = isComercializador
    ? 'Comercializador'
    : isVeterinario
      ? 'Veterinario'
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
            ) : isVeterinario ? (
              <span className="text-[10px] font-sans font-bold tracking-wider text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded inline-block uppercase w-fit">
                Clínica Vet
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
              end={
                item.to === '/dashboard' ||
                item.to === '/dashboard-comercial' ||
                item.to === '/dashboard-veterinario'
              }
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
                {isComercializador ? 'Bolsa Ganadera' : isVeterinario ? 'Módulo Médico' : 'Engorde Bovino'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isComercializador && (
              <button
                type="button"
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="relative flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white text-slate-700 shadow-sm cursor-pointer"
                title="Notificaciones"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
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

          <div className="flex items-center gap-4">
            {/* Campana de Notificaciones */}
            {!isComercializador && (
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setShowNotifDropdown((prev) => !prev)}
                  className="relative flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition-colors cursor-pointer"
                  title="Notificaciones del sistema"
                >
                  <Bell size={18} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifDropdown && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                          Notificaciones ({unreadCount})
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllAsRead}
                            className="text-[11px] font-semibold text-emerald-600 hover:underline cursor-pointer"
                          >
                            Marcar leídas
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-500">
                            No hay alertas pendientes hoy.
                          </div>
                        ) : (
                          notifications.map((n) => {
                            const isRead = readIds.includes(n.id);
                            return (
                              <div
                                key={n.id}
                                onClick={() => setReadIds((prev) => [...new Set([...prev, n.id])])}
                                className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors hover:bg-slate-50 ${
                                  isRead ? 'opacity-60' : 'bg-emerald-50/20'
                                }`}
                              >
                                <div className="mt-0.5 shrink-0">
                                  {n.type === 'danger' && <AlertTriangle size={16} className="text-red-500" />}
                                  {n.type === 'warning' && <AlertTriangle size={16} className="text-amber-500" />}
                                  {n.type === 'success' && <CheckCircle2 size={16} className="text-emerald-600" />}
                                  {n.type === 'info' && <Info size={16} className="text-blue-500" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold text-slate-900">{n.title}</div>
                                  <p className="text-xs text-slate-600 m-0 mt-0.5 leading-snug">{n.message}</p>
                                  <span className="text-[10px] text-slate-400 mt-1 block">{n.date}</span>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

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
              <strong>Acceso restringido:</strong> No tienes permisos para acceder a ese módulo.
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
