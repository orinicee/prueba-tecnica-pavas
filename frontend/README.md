# Frontend - Taller de Motos

Frontend desarrollado con React, React Router y Axios para la gestión de un taller de motos.

## 🚀 Tecnologías

- **React** (JavaScript ES6+)
- **React Router** - Navegación
- **Axios** - Cliente HTTP
- **Vite** - Build tool y dev server

## 📋 Requisitos Previos

- Node.js (v16 o superior)
- npm o yarn
- Backend API corriendo (ver [taller-motos-api](https://github.com/orinicee/taller-motos-api))

## 🔧 Instalación

1. Instalar dependencias:

```bash
npm install
```

2. Configurar la URL del backend (opcional):

Por defecto, el proyecto está configurado para usar un proxy que redirige las peticiones `/api` a `http://localhost:3000`. Si tu backend corre en otro puerto o dominio, edita `vite.config.js`:

```javascript
proxy: {
  '/api': {
    target: 'http://localhost:3000', // Cambia aquí la URL de tu backend
    changeOrigin: true
  }
}
```

O puedes modificar directamente `src/services/api.js` para usar una URL absoluta:

```javascript
const api = axios.create({
  baseURL: 'http://localhost:3000/api', // URL completa del backend
  // ...
})
```

## 🏃 Ejecutar en Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 📦 Build para Producción

```bash
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`

Para previsualizar el build:

```bash
npm run preview
```

## 📱 Pantallas

### 1. Listado de Órdenes (`/work-orders`)

- Tabla con información de órdenes (placa, cliente, estado, fecha, total)
- Filtros por estado y placa
- Paginación
- Botón para crear nueva orden

### 2. Crear Orden (`/work-orders/new`)

- Búsqueda de moto por placa
- Si la moto no existe, permite registro rápido de cliente y moto
- Formulario para crear la orden con fecha de entrada y descripción de falla

### 3. Detalle de Orden (`/work-orders/:id`)

- Información completa de cliente y moto
- Cambio de estado (solo transiciones válidas según el flujo)
- Gestión de ítems (agregar y eliminar)
- Cálculo automático del total

## 🔄 Flujo de Estados

La aplicación valida las transiciones de estado según el flujo definido:

```
RECIBIDA → DIAGNOSTICO → EN_PROCESO → LISTA → ENTREGADA
```

- Se permite **CANCELADA** desde cualquier estado excepto **ENTREGADA**
- Las transiciones inválidas muestran un mensaje de error claro

## 🎨 Características UX

- ✅ Mensajes de error claros y visibles
- ✅ Indicadores de carga durante las peticiones
- ✅ Mensajes de éxito para acciones completadas
- ✅ Validación de formularios en el cliente
- ✅ Confirmaciones para acciones destructivas
- ✅ Diseño responsive y moderno

## 📁 Estructura del Proyecto

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── Loading.jsx
│   │   ├── ErrorMessage.jsx
│   │   └── SuccessMessage.jsx
│   ├── pages/               # Páginas principales
│   │   ├── WorkOrderList.jsx
│   │   ├── CreateWorkOrder.jsx
│   │   └── WorkOrderDetail.jsx
│   ├── services/            # Servicios API
│   │   └── api.js
│   ├── utils/               # Utilidades
│   │   └── workOrderStatus.js
│   ├── App.jsx              # Componente principal
│   ├── main.jsx             # Punto de entrada
│   └── index.css            # Estilos globales
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## 🔌 Endpoints Utilizados

### Clientes
- `GET /api/clients?search=` - Listar clientes
- `POST /api/clients` - Crear cliente
- `GET /api/clients/:id` - Obtener cliente

### Motos
- `GET /api/bikes?plate=` - Listar motos (filtro por placa)
- `POST /api/bikes` - Crear moto
- `GET /api/bikes/:id` - Obtener moto

### Órdenes de Trabajo
- `GET /api/work-orders?status=&plate=&page=&pageSize=` - Listar órdenes
- `POST /api/work-orders` - Crear orden
- `GET /api/work-orders/:id` - Obtener orden
- `PATCH /api/work-orders/:id/status` - Actualizar estado
- `POST /api/work-orders/:id/items` - Agregar ítem
- `DELETE /api/work-orders/items/:itemId` - Eliminar ítem

## 🛠️ Scripts Disponibles

- `npm run dev` - Iniciar servidor de desarrollo
- `npm run build` - Compilar para producción
- `npm run preview` - Previsualizar build de producción
- `npm start` - Alias para `npm run dev`

## 📝 Notas

- Asegúrate de que el backend esté corriendo antes de iniciar el frontend
- El proxy de Vite solo funciona en desarrollo. Para producción, configura CORS en el backend o usa un servidor web con proxy
- Los formatos de fecha y moneda están configurados para español (es-ES) y pesos colombianos (COP)

## 📄 Licencia

ISC
