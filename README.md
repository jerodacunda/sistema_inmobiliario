# Sistema de Gestión Inmobiliaria



Backend desarrollado con FastAPI para administración de alquileres inmobiliarios, contratos, pagos, ajustes automáticos por índice y gestión integral de propiedades e inquilinos.

## Tecnologías

- Python
- FastAPI
- SQLAlchemy
- Pydantic
- JWT Authentication
- SQLite / PostgreSQL compatible
- Alembic-ready architecture
- Logging centralizado

---

# Funcionalidades principales

## Autenticación y usuarios

- Login mediante JWT
- Roles de usuario
- Usuario administrador inicial automático
- Cambio obligatorio de contraseña inicial
- Protección de endpoints con autenticación

## Propietarios

- Alta, baja, modificación y consulta
- Asociación con propiedades
- Búsqueda y filtrado

## Propiedades

- Gestión completa de propiedades
- Asociación con propietarios
- Datos completos de ubicación
- Estado y disponibilidad

## Inquilinos

- Gestión completa de inquilinos
- Información personal y contacto
- Asociación con contratos

## Alquileres

- Alta y administración de alquileres
- Estados de contrato
- Fechas de inicio y finalización
- Honorarios configurables
- Frecuencias de ajuste
- Formas de pago
- Dashboard de contratos activos

## Pagos mensuales

- Generación automática de pagos
- Registro de pagos realizados
- Gestión de impagos
- Honorarios automáticos
- Protección de pagos editados manualmente

## Índices económicos

- Carga de índices mensuales
- Cálculo de índices efectivos
- Consulta histórica
- Obtención automática para ajustes

## Actualizaciones automáticas de alquiler

- Ajustes individuales
- Ajustes masivos por mes
- Validaciones de:
  - frecuencia contractual
  - historial previo
  - fechas válidas
  - pagos existentes
- Historial completo de ajustes
- Deshacer último ajuste
- Actualización automática de pagos futuros

## Dashboard

Información resumida sobre:

- contratos activos
- ajustes próximos
- vencimientos próximos
- contratos por vencer
- pagos impagos
- resumen mensual de actividad

---

# Logging

El sistema registra:

- requests HTTP
- intentos de ajuste
- ajustes exitosos
- validaciones fallidas
- errores inesperados
- operaciones críticas

Formato:

timestamp | level | modulo | mensaje

---

# Estructura del proyecto
```
backend/

├── auth.py  
├── logger.py  
├── main.py  
├── settings.py  
│  
├── models/  
│   ├── base.py  
│   ├── database.py  
│   ├── enums.py  
│   ├── usuario.py  
│   ├── propietario.py  
│   ├── propiedad.py  
│   ├── inquilino.py  
│   ├── contrato.py  
│   └── indice.py  
│  
├── routers/  
│   ├── auth_router.py  
│   ├── propietarios.py  
│   ├── propiedades.py  
│   ├── inquilinos.py  
│   ├── contratos.py  
│   └── indices.py  
│  
├── services/  
│   ├── dashboard_service.py  
│   ├── ajuste_service.py  
│   ├── contrato_service.py  
│   ├── pago_service.py  
│   ├── indice_service.py 
│   ├── propiedad_service.py 
│   ├── propietario_service.py 
│   ├── usuario_service.py 
│   ├── inquilino_service.py 
│   └── helpers/ 
│  
├── schemas/  
│   ├── auth.py  
│   ├── usuario.py  
│   ├── propietario.py  
│   ├── propiedad.py  
│   ├── inquilino.py  
│   ├── contrato.py  
│   ├── pago.py  
│   ├── ajuste.py  
│   └── indice.py  
│  
├── utils/  
└── backups/ 
```

---

# Variables de entorno

Ejemplo:

DATABASE_URL=sqlite:///brokers.db

SECRET_KEY=super_secret_key

FRONTEND_URL=http://localhost:5173

DEBUG=True

---

# Inicialización

Instalar dependencias:

pip install -r requirements.txt

Ejecutar:

uvicorn main:app --reload

Primer usuario generado automáticamente:

email: admin@inmobiliaria.com

password: admin1234

---

# API Docs

Swagger:

/docs

Redoc:

/redoc

---

# Frontend

```
frontend/
├── src/
│ ├── api/
│ │ └── client.js
│ │
│ ├── components/
│ │ ├── CrudPage.jsx 
│ │ ├── PrintModal.jsx
│ │ ├── SearchBar.jsx
│ │ └── Shell.jsx 
│ │
│ ├── pages/
│ │ ├── Dashboard.jsx 
│ │ ├── Contratos.jsx 
│ │ ├── AjusteMensual.jsx 
│ │ ├── Propiedades.jsx 
│ │ ├── Propietarios.jsx
│ │ ├── Inquilinos.jsx
│ │ ├── LoginPage.jsx
│ │ ├── CambiarPassword.jsx
│ │ ├── Indices.jsx 
│ │ └── Usuarios.jsx
│ │
│ │
│ ├── hooks/
│ │ ├── useSortedData.js
│ │ └── useUrlSearch.js
│ │
│ ├── context/
│ │ ├── ThemeContext.jsx
│ │ └── AuthContext.jsx
│ │
│ ├── App.jsx
│ ├── main.jsx
│ └── index.css
│
├── .env
├── package.json
├── package-lock.json
├── index.html
└── vite.config.js
```