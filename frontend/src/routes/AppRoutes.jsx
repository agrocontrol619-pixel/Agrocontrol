import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { LotsProvider } from '../context/LotsContext';
import { ProtectedRoute } from './ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';
import Login from '../pages/Login/Login';
import Register from '../pages/Login/Register';
import Dashboard from '../pages/Dashboard/Dashboard';
import Livestock from '../pages/Livestock/Livestock';
import Lots from '../pages/Lots/Lots';
import Weighing from '../pages/Weighing/Weighing';
import Feeding from '../pages/Feeding/Feeding';
import Veterinary from '../pages/Veterinary/Veterinary';
import DashboardVeterinario from '../pages/Veterinary/DashboardVeterinario';
import MedicalInventory from '../pages/Veterinary/MedicalInventory';
import Costs from '../pages/Costs/Costs';
import Reports from '../pages/Reports/Reports';
import Settings from '../pages/Settings/Settings';
import CattleOffers from '../pages/CattleOffers/CattleOffers';
import UserManagement from '../pages/Users/UserManagement';
import Landing from '../pages/Landing/Landing';

// Nuevas Vistas del Módulo Comercializador
import DashboardComercial from '../pages/Comercial/DashboardComercial';
import MisOfertas from '../pages/Comercial/MisOfertas';
import Marketplace from '../pages/Comercial/Marketplace';

import AnimalHistory from '../pages/Livestock/AnimalHistory';
import PublicAnimalVerify from '../pages/Livestock/PublicAnimalVerify';
import WeighingLotDetail from '../pages/Weighing/WeighingLotDetail';
import LotDetail from '../pages/Lots/LotDetail';

// Redirección inteligente de raíz/dashboard según rol
function RoleBasedHomeRedirect() {
  const { isComercializador, isVeterinario } = useAuth();
  if (isComercializador) return <Navigate to="/dashboard-comercial" replace />;
  if (isVeterinario) return <Navigate to="/dashboard-veterinario" replace />;
  return <Navigate to="/dashboard" replace />;
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LotsProvider>
          <Routes>
            {/* Rutas públicas */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verificar/:arete" element={<PublicAnimalVerify />} />

            {/* Rutas protegidas */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <DashboardLayout>
                    <Routes>
                      {/* Redirección raíz dentro del dashboard */}
                      <Route index element={<RoleBasedHomeRedirect />} />

                      {/* ── MÓDULOS DEL COMERCIALIZADOR ── */}
                      <Route
                        path="dashboard-comercial"
                        element={
                          <ProtectedRoute allowedRoles={['COMERCIALIZADOR', 'ADMIN', 'ADMINISTRADOR']}>
                            <DashboardComercial />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="mis-ofertas"
                        element={
                          <ProtectedRoute allowedRoles={['COMERCIALIZADOR', 'ADMIN', 'ADMINISTRADOR']}>
                            <MisOfertas />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="marketplace"
                        element={
                          <ProtectedRoute allowedRoles={['COMERCIALIZADOR', 'ADMIN', 'ADMINISTRADOR']}>
                            <Marketplace />
                          </ProtectedRoute>
                        }
                      />

                      {/* ── MÓDULOS DEL VETERINARIO ── */}
                      <Route
                        path="dashboard-veterinario"
                        element={
                          <ProtectedRoute allowedRoles={['VETERINARIO', 'ADMIN', 'ADMINISTRADOR']}>
                            <DashboardVeterinario />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="inventario-medico"
                        element={
                          <ProtectedRoute allowedRoles={['VETERINARIO', 'ADMIN', 'ADMINISTRADOR']}>
                            <MedicalInventory />
                          </ProtectedRoute>
                        }
                      />

                      {/* ── MÓDULOS DE PRODUCCIÓN (Admin y Ganadero; Veterinario solo en Padrón y Sanidad) ── */}
                      <Route
                        path="dashboard"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <Dashboard />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="livestock"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'VETERINARIO', 'GANADERO', 'CLIENTE']}>
                            <Livestock />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="animal/:arete"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'VETERINARIO', 'GANADERO', 'CLIENTE']}>
                            <AnimalHistory />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="lots"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <Lots />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="lots/:id"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <LotDetail />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="weighing"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <Weighing />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="weighing/lot/:id"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <WeighingLotDetail />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="feeding"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <Feeding />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="veterinary"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'VETERINARIO', 'GANADERO', 'CLIENTE']}>
                            <Veterinary />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="costs"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <Costs />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="reports"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR', 'GANADERO', 'CLIENTE']}>
                            <Reports />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="cattle-offers"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR']}>
                            <CattleOffers />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="users"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR']}>
                            <UserManagement />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="settings"
                        element={
                          <ProtectedRoute allowedRoles={['ADMIN', 'ADMINISTRADOR']}>
                            <Settings />
                          </ProtectedRoute>
                        }
                      />

                      {/* Fallback inteligente */}
                      <Route path="*" element={<RoleBasedHomeRedirect />} />
                    </Routes>
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </LotsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;
