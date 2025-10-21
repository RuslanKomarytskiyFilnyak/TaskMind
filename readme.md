# 🧠 TaskMind – Gestor de Tareas con IA

TaskMind es una aplicación **Full Stack** desarrollada con **Ruby (Sinatra)** en el backend y **Vue.js 3 + TypeScript** en el frontend. Permite gestionar tareas de forma sencilla y además integra **Inteligencia Artificial** para generar **resúmenes diarios inteligentes** de productividad.

---

## 🚀 Características Principales

✅ Crear, editar, completar y eliminar tareas  
✅ Filtrar tareas por estado (todas, completadas, pendientes)  
✅ Interfaz moderna y responsiva  
✅ Backend REST con Ruby y PostgreSQL  
✅ Arquitectura en contenedores con Docker  
✅ Integración con **OpenRouter AI** para generar _resumen diario inteligente_  
✅ Preparado para escalabilidad  

---

## 🛠️ Tecnologías Utilizadas

### Backend
- Ruby
- Sinatra (API REST)
- Sequel (ORM)
- PostgreSQL
- Docker + Docker Compose
- Rack CORS
- JSON
- dotenv

### Frontend
- Vue.js 3 (Composition API)
- TypeScript
- Vite
- Fetch API
- CSS personalizado
- OpenRouter API (IA)
- Modelo IA: Mistral 7B (Free Tier)

---

## 📦 Instalación

### ✅ Requisitos previos
Antes de iniciar, asegúrate de tener instalado:

- Docker y Docker Compose
- Node.js y npm
- Ruby (si deseas levantar backend sin Docker)

---

### ▶️ Ejecutar con Docker

```bash
docker compose up --build
Backend disponible en: http://localhost:4567

Base de datos en: localhost:5432