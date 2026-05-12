# MediFeast

Aplicación móvil de recetas saludables diseñada para personas con condiciones médicas específicas.

## Descripción

MediFeast es una aplicación que permite a los usuarios explorar recetas saludables adaptadas a diferentes condiciones médicas como diabetes, hipertensión y problemas renales. La app incluye filtros por tipo de comida (desayuno, almuerzo, cena, snack), tipo de dieta (vegana, vegetariana, omnívora) y condición médica.

## Características

- Autenticación de usuarios (login/registro)
- Exploración de recetas por categoría
- Filtros por condición médica (diabetes, hipertensión, renal)
- Filtros por tipo de dieta (vegana, vegetariana, omnívora)
- Interfaz en español

## Tech Stack

### Frontend
- Expo (React Native)
- TypeScript
- React Navigation
- AsyncStorage
- React Native Paper

### Backend
- Node.js
- Express
- TypeScript
- PostgreSQL
- MongoDB
- JWT Authentication
- bcryptjs

## Estructura del Proyecto

```
medifeast/
├── frontend/          # Aplicación móvil (Expo)
│   ├── src/
│   │   ├── presentation/
│   │   │   ├── screens/    # Pantallas de la app
│   │   │   └── styles/     # Estilos de componentes
│   │   ├── navigation/     # Configuración de navegación
│   │   ├── context/        # Contextos de React
│   │   ├── services/       # Servicios de almacenamiento
│   │   └── utils/          # Utilidades
│   └── assets/            # Imágenes y fuentes
├── backend/           # API REST
│   └── src/
│       ├── domain/        # Modelos y servicios del dominio
│       ├── application/   # Casos de uso
│       ├── infrastructure/# Repositorios y base de datos
│       └── interfaces/    # Controladores y rutas
└── package.json       # Dependencias principales
```

## Instalación

### Prerrequisitos
- Node.js (v18+)
- npm o yarn
- Expo CLI

### Frontend

```bash
cd medifeast
npm install
npm start
```

### Backend

```bash
cd backend
npm install
npm run dev
```

## Rutas API

### Autenticación
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/login` - Iniciar sesión

### Recetas
- `GET /api/recipes` - Obtener todas las recetas
- `GET /api/recipes/:id` - Obtener receta por ID

### Formularios
- `POST /api/form` - Guardar respuestas del formulario de salud

## Licencia

ISC