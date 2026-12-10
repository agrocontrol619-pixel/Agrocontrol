# Anexo B. Manual de Usuario del Sistema Web MaxPeso

**Sistema:** MaxPeso — Gestión Integral de Engorde Bovino en Confinamiento  
**Ubicación de Aplicación:** Vallegrande, Santa Cruz, Bolivia  
**Acceso Web (Producción):** `https://web-production-d4159526.up.railway.app`  

---

## 1. Introducción y Requisitos de Acceso

El presente manual describe de forma práctica y paso a paso el funcionamiento del sistema web **MaxPeso**, diseñado para el control zootécnico, sanitario, nutricional, geoespacial y financiero del engorde bovino en confinamiento.

### Requisitos Mínimos
- **Dispositivo:** Computadora de escritorio, laptop, tablet o teléfono inteligente (Android / iOS).
- **Navegador web actualizado:** Google Chrome, Microsoft Edge, Safari o Mozilla Firefox.
- **Conexión a Internet:** Requerida para sincronización en tiempo real con el servidor en la nube (Railway / PostgreSQL).

---

## 2. Roles del Sistema e Inicio de Sesión

**MaxPeso** implementa un Control de Acceso Basado en Roles (**RBAC**), asegurando que cada integrante de la hacienda visualice únicamente los módulos correspondientes a sus funciones:

| Rol | Módulos Autorizados | Responsabilidad Principal |
| :--- | :--- | :--- |
| **Administrador** | Todos los módulos, Costos, Reportes, Usuarios y Configuración. | Supervisión integral de lotes, finanzas, aprobaciones y auditoría general. |
| **Ganadero** | Panel Principal, Padrón de Ganado, Lotes, Pesajes, Alimentación y Sanidad (consulta). | Registro diario en corral: altas de ganado, pesajes, raciones alimenticias y lotes. |
| **Veterinario** | Padrón (consulta/QR), Pesajes y Sanidad (catálogo, tratamientos, dosis y cuarentena). | Diagnósticos clínicos, aplicación de dosis, control de días de retiro y brotes. |
| **Comercializador** | Ofertas de Ganado, Precios de Mercado y Verificación QR de lotes aptos. | Gestión de ofertas comerciales y monitoreo de precios por departamento. |

### Pasos para Iniciar Sesión
1. Ingrese a la dirección web del sistema (`/login`).
2. Escriba su **Usuario** y **Contraseña** asignados por el Administrador.
3. Haga clic en **"Iniciar Sesión"**. El sistema lo redirigirá automáticamente a su panel correspondiente.

---

## 3. Guía Operativa por Módulos

### 3.1. Panel Principal (Dashboard)
Al ingresar, el usuario visualiza los indicadores clave de desempeño (**KPIs**) en tiempo real:
- **Animales Activos** y **Lotes Activos**.
- **Peso Promedio (kg)** y **GMD Promedio (kg/día)** del hato.
- **Consumo del Último Día (kg)** y **Costo Acumulado (Bs)**.
- **Alertas Sanitarias**, **Animales en Retiro** y **Capacidad Total Instalada (cabezas)**.
- Gráficos interactivos de evolución de peso y GMD promedio por lote.

---

### 3.2. Gestión de Lotes y Georreferenciación Satelital
Ubicación en el menú lateral: **Lotes** (`/lots`).

1. **Crear un Lote:** Haga clic en **"+ Nuevo Lote"**, ingrese el código (ej. `LOTE-01`), nombre, corral, fecha de inicio y estado (`PLANIFICADO` o `ACTIVO`).
2. **Dibujar Potrero en Mapa (Opcional):**
   - Utilice el buscador de ubicación (departamento, municipio o localidad) para centrar el mapa satelital.
   - Trace los vértices del terreno directamente sobre la imagen satelital.
   - El sistema calculará automáticamente el **área en hectáreas**, la **capacidad estimada de cabezas** según la tasa de carga configurada y las recomendaciones de diseño (cantidad de corrales, frente de comedero en metros y bebederos).
3. **Detalle del Lote:** Al hacer clic en un lote, se visualizan sus métricas acumuladas, la lista de animales asignados (con cambio rápido de estado: *Vivo*, *Vendido*, *Baja*) y el botón **"+ Carga Masiva"**.

---

### 3.3. Padrón de Ganado, Carga Masiva y Códigos QR
Ubicación en el menú lateral: **Padrón de Ganado** (`/livestock`).

#### A. Registro Individual
1. Haga clic en **"+ Registrar Animal"**.
2. Complete el número de **Arete** (único), **Raza**, **Sexo**, **Edad (meses)**, **Peso de entrada (kg)**, **Fecha de entrada**, **Precio de compra (Bs)** y **Lote** asignado.
3. Presione **Guardar**.

#### B. Carga Masiva por Lote (5, 10 o más cabezas)
1. Haga clic en **"+ Carga Masiva por Lote"** (en Padrón de Ganado o dentro del Detalle del Lote).
2. Seleccione el **Lote de destino**, ingrese la **Cantidad de cabezas**, el **Peso promedio por cabeza (kg)** (el sistema calcula automáticamente la **Masa total del lote**), **Raza**, **Sexo** y opcionalmente un **Prefijo de Arete** (ej. `N-`).
3. Al confirmar, **MaxPeso** genera automáticamente los aretes secuenciales (`N-001`, `N-002`, ...) y muestra los **códigos QR individuales** listos para imprimir o consultar.

#### C. Expediente del Animal y Escáner QR
- Haga clic en el ícono de **Ojo** para abrir el expediente completo del bovino (pestañas: *Datos*, *Pesajes*, *Sanidad*, *Costos* y *Alimentación*).
- Haga clic en el botón superior **"Escanear QR"** (o el ícono QR de cada fila) para verificar desde cualquier teléfono móvil si el animal está **Apto para faeno** o en **Período de Retiro**.

---

### 3.4. Control de Pesajes y Cálculo de GMD
Ubicación en el menú lateral: **Pesajes** (`/weighing`).

1. Seleccione el **Lote** que ingresará a báscula.
2. En la tabla de **Animales del Lote**, seleccione la **Fecha de sesión**, ingrese el **Peso Nuevo (kg)** de cada arete y presione **Guardar** (o utilice **"+ Pesaje Masivo"**).
3. El sistema calcula automáticamente la **Ganancia Media Diaria (GMD)** en `kg/día` comparando contra el pesaje anterior (o el peso de entrada), mostrando la tendencia (`Sube`, `Baja`, `Estable`) y el promedio del lote.

---

### 3.5. Alimentación y Control de Dietas
Ubicación en el menú lateral: **Alimentación** (`/feeding`).

1. **Configurar Dietas:** Registre fórmulas alimenticias indicando nombre, descripción y costo por kilogramo (`Bs/kg`).
2. **Registrar Ración Diaria:** Seleccione la fecha, el lote, el tipo de alimento/dieta, la cantidad ofrecida (`kg`) y el rechazo o sobrante (`kg`).
3. **MaxPeso** calcula automáticamente el **Consumo Real Total (`ofrecido - rechazo`)**, el **consumo por animal** y el **costo diario imputado**.

---

### 3.6. Sanidad Veterinaria, Dosis y Cuarentena
Ubicación en el menú lateral: **Sanidad** (`/veterinary`).

1. **Nuevo Tratamiento Clínico:** Haga clic en **"+"** / **"Registrar Tratamiento"**, seleccione el lote y el arete del animal, ingrese el diagnóstico, el medicamento del catálogo, la dosis inicial, el costo y, opcionalmente, la duración o fecha de finalización.
2. **Seguimiento por Dosis (Tratamientos Agrupados):**
   - En la columna **Seguimiento** de la tabla (o dentro de la pestaña **Sanidad** del expediente del animal), haga clic en **"+ Nueva Dosis"** para agregar aplicaciones posteriores al mismo caso clínico sin duplicar tratamientos.
   - Puede especificar la **Fecha de inicio**, **Fecha de fin** (al cumplirse la fecha indicada, el sistema marca automáticamente el tratamiento como **Finalizado**) o marcar manualmente **Finalizado**.
3. **Cálculo Automático de Retiro y Cuarentena:**
   - La fecha **Apto Faeno** se recalcula automáticamente a partir de la **última dosis aplicada** sumando los días de retiro del fármaco.
   - Si el plazo de retiro sigue vigente, el animal aparece con la alerta roja **"En Retiro"**.
   - Ante múltiples animales con el mismo diagnóstico, el panel muestra la alerta de brote permitiendo activar **Cuarentena preventiva** con un clic.

---

### 3.7. Costos Operativos y Reportes Analíticos
- **Costos** (`/costs`): Permite registrar egresos por categoría (*Alimentación*, *Sanidad*, *Mano de Obra*, *Fletes*, *Mantenimiento*) imputados directamente a un lote o animal específico.
- **Reportes y Analítica** (`/reports`):
  - **Financiero:** Seleccione el **Mes**, **Año** y precio referencial (`Bs/kg`) para visualizar el **Balance Neto (Ganancia/Pérdida)**, **ROI**, **Costos del Período** y **Valor del Ganado** activo ingresado hasta ese período.
  - **Engorde y Nutrición:** Gráfico horizontal de peso promedio por lote y consumo alimenticio acumulado.
  - **Sanidad y Potreros:** Resumen de animales en retiro, cuarentenas vigentes y ocupación de capacidad por lote.
  - **Exportación:** Botones superiores **"Exportar CSV"** e **"Imprimir / PDF"** para generar respaldos contables y gerenciales.

---

### 3.8. Ofertas de Ganado y Precios de Mercado
Ubicación en el menú lateral: **Ofertas de Ganado** (`/cattle-offers`).
- Permite consultar los precios referenciales por kilogramo en los **9 departamentos de Bolivia**.
- Los usuarios **Administrador** y **Comercializador** pueden publicar y gestionar ofertas de lotes de ganado con fotografía, cantidad de cabezas, edad y peso promedio.

---

## 4. Recomendaciones de Uso y Cierre de Sesión
1. Verifique siempre el código QR antes de despachar ganado a faena para confirmar que no existan días de retiro vigentes.
2. Al finalizar su jornada en dispositivos compartidos, haga clic en el botón **Cerrar Sesión** en la parte inferior izquierda del menú lateral para proteger la seguridad de su cuenta.
