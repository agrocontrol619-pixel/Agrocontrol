# 🐂 AgroControl - Sistema Integrado de Gestión Agropecuaria y Confinamiento Bovino

AgroControl es una plataforma web completa desarrollada para el control operativo, productivo, sanitario y financiero de confinamientos bovinos y fincas ganaderas.

---

## 📐 Estructura del Proyecto Organizada

```text
agro/
├── config/                  # Configuración principal de Django (settings, urls, wsgi)
├── users/                   # App Django: Usuarios, roles y autenticación JWT
├── lots/                    # App Django: Lotes, potreros y capacidad espacial
├── livestock/               # App Django: Padrón de ganado (Animales y aretes)
├── weighing/                # App Django: Pesajes periódicos y cálculo de GMD (kg/día)
├── feeding/                 # App Django: Dietas y registros de alimentación
├── veterinary/              # App Django: Productos sanitarios, tratamientos y retiro
├── costs/                   # App Django: Gestión de egresos y costos por categoría
├── dashboard/               # App Django: Endpoints de agregación y métricas en tiempo real
├── reports/                 # App Django: Endpoints de reporte consolidado
│
├── frontend/                # Aplicación SPA en React 19 + Vite 8
│   ├── public/              # Archivos estáticos públicos
│   └── src/
│       ├── assets/          # Imágenes y logotipos
│       ├── components/      # Componentes UI reutilizables (Modales, Badges, Headers)
│       ├── context/         # AuthContext y manejo global de sesión JWT
│       ├── layouts/         # DashboardLayout (Sidebar, Topbar, Responsive Grid)
│       ├── pages/           # Vistas por módulo:
│       │   ├── Costs/       # Gestión de costos
│       │   ├── Dashboard/   # KPIs y gráficos analíticos en tiempo real (Chart.js)
│       │   ├── Feeding/     # Control de alimentación
│       │   ├── Livestock/   # Padrón de ganado
│       │   ├── Login/       # Formulario de inicio de sesión
│       │   ├── Lots/        # Administración de potreros
│       │   ├── Reports/     # Generación e impresión de reportes y exportación CSV
│       │   ├── Settings/    # Configuración de cuenta y parámetros
│       │   ├── Veterinary/  # Control sanitario y alerta de periodo de retiro
│       │   └── Weighing/    # Control de pesajes y metas GMD
│       ├── routes/          # AppRoutes.jsx y ProtectedRoute.jsx
│       └── services/        # api.js (Axios con interceptores JWT Bearer)
│
├── db.sqlite3               # Base de datos SQLite local
├── manage.py                # Script CLI de Django
├── requirements.txt         # Dependencias Python de producción/desarrollo
└── register_admin.py        # Script auxiliar para registro automático en Django Admin
```

---

## ⚡ Guía de Inicio Rápido (Despliegue Local)

### 1. Requisitos Previos
- Python 3.10+
- Node.js 18+

### 2. Iniciar el Backend (Django - Puerto 8000)
```bash
# Activar entorno virtual y correr servidor
.\venv\Scripts\python.exe manage.py runserver 8000
```
- API REST: `http://localhost:8000/api/`
- Panel de Administración: `http://localhost:8000/admin/`

### 3. Iniciar el Frontend (React/Vite - Puerto 5173)
```bash
cd frontend
npm run dev
```
- Aplicación Web: `http://localhost:5173/`

### 🔑 Credenciales por Defecto
- **Usuario:** `admin`
- **Contraseña:** `admin123`

---

## 🔌 API Endpoints Principales

| Módulo | Endpoint | Descripción |
| :--- | :--- | :--- |
| **Auth** | `POST /api/auth/login/` | Iniciar sesión y obtener JWT tokens |
| **Auth** | `POST /api/auth/refresh/` | Refrescar access token |
| **Lotes** | `GET / POST /api/lots/` | Listar y crear potreros |
| **Ganado** | `GET / POST /api/animals/` | Inventario de animales |
| **Pesajes** | `GET / POST /api/weighings/` | Registrar pesajes y GMD |
| **Alimentación** | `GET / POST /api/feeding-records/` | Control de raciones |
| **Sanidad** | `GET / POST /api/treatments/` | Tratamientos y periodos de retiro |
| **Costos** | `GET / POST /api/cost-records/` | Egresos y gastos operacionales |
| **Dashboard** | `GET /api/dashboard/stats/` | Métricas y KPIs consolidados |
| **Reportes** | `GET /api/reports/summary/` | Resumen ejecutivo |
