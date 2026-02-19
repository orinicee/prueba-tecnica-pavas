# 🏍️ Sistema de Gestión - Taller de Motos

Este repositorio contiene la solución integral para la gestión de un taller, dividida en un ecosistema de Cliente/Servidor.

## 📂 Estructura del Repositorio

- **/backend**: API REST construida con Node.js, Express, Sequelize y MySQL. [Ver detalle](./backend/README.md)
- **/frontend**: Aplicación SPA construida con React, Vite y Axios. [Ver detalle](./frontend/README.md)

## 🛠️ Inicio Rápido (Full Stack)

Para levantar ambos entornos simultáneamente:

### 1. Requisitos
- Docker Desktop
- Node.js 18+

### 2. Pasos
1. **Base de Datos:**
   ```bash
   cd backend && docker compose up -d