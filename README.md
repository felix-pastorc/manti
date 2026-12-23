# MANTi

[![CI](https://github.com/felix-pastorc/manti/actions/workflows/ci.yml/badge.svg)](https://github.com/felix-pastorc/manti/actions/workflows/ci.yml)

Plataforma SaaS de mantenimiento preventivo con trazabilidad por código QR y marketplace de técnicos verificados, diseñada para MYPES y hogares en Cajamarca, Perú.

Demo en vivo: https://manti-cajamarca.vercel.app

## Alcance funcional

- **Hero interactivo 3D (`/`):** escena de estudio industrial en WebP (`src/assets/hero-studio-backdrop.webp`), escáner QR en vivo con `<QRCodeSVG>` real apuntando a `EQ-042`, haz láser animado, spotlight de cursor e inclinación 3D en escritorio, y capas HUD responsivas (con adaptación táctil y soporte para `prefers-reduced-motion`).
- **Panel de activos (`/app`):** registro de equipos (`EQ-XXX`), seguimiento de estado operativo, gráficos de ahorro y monitoreo de vigencia de certificados regulatorios (ITSE, Pozo a Tierra, Extintores).
- **Trazabilidad QR (`/qr/:id`):** generación y descarga de stickers QR en formato SVG y PNG (`qrcode.react`). Al escanear un código se abre la ficha mobile-first del equipo con semáforo de salud, datos técnicos e historial cronológico de intervenciones.
- **Triaje asistido de fallas:** formulario guiado por síntomas que estima causa probable, nivel de urgencia, rango referencial de costo en soles (`S/`), especialidad requerida y mensaje prellenado para contacto por WhatsApp.
- **Marketplace de técnicos verificados (`/app/marketplace`):** directorio filtrable por especialidad y nivel de certificación — Nivel 1 para hogares y Nivel 2 para empresas con póliza SCTR vigente — con agendamiento de órdenes de servicio (`ORD-XXXX`) vinculadas al historial del equipo.
- **Reporte regulatorio ITSE / SUNAFIL:** generación de reporte imprimible en formato A4 (`@media print`) con certificados del local, inventario de equipos y respaldo SCTR de técnicos Nivel 2.

## Arquitectura actual

El proyecto opera actualmente como prototipo funcional en navegador desplegado como SPA en Vercel (`vercel.json` redirige todas las rutas a `/index.html`).

- **Enrutamiento y estado global:** gestionados en `src/context/AppContext.tsx` mediante la History API del navegador (`/`, `/app`, `/app/marketplace`, `/qr/:id`).
- **Persistencia local:** almacenamiento en `localStorage` (`manti_equipments_v2` para equipos e historial, `manti_theme_v1` para tema claro/oscuro) inicializado desde datos semilla en `src/data/seed.ts`, con opción para restaurar los datos demo desde la interfaz.

## Arquitectura de navegación

```mermaid
flowchart LR
  User["Usuario / Navegador"] --> Vercel["vercel.json (rewrite /(.*) -> /index.html)"]
  Vercel --> Router["AppContext (History API + App.tsx)"]
  Router -->|"/"| Landing["Landing comercial"]
  Router -->|"/app"| Dashboard["Dashboard MYPE"]
  Router -->|"/app/marketplace"| Marketplace["Marketplace de técnicos"]
  Router -->|"/qr/:id"| QR["Ficha QR (fallback EQ-042)"]
  Landing --> Dashboard
  Dashboard --> Marketplace
  Dashboard --> QR
  QR --> Marketplace
  Router <--> Storage["localStorage (manti_equipments_v2, manti_theme_v1)"]
  Seed["src/data/seed.ts"] -.->|"Inicializa / Restaura demo"| Storage
```

## Alcance actual y roadmap a producción

**Fuera del alcance del prototipo:**

- Sin backend ni autenticación real (gestión de cuentas, roles o sesiones multiempresa).
- Sin almacenamiento en la nube (los datos residen únicamente en `localStorage` del navegador).
- Triaje heurístico ejecutado en cliente, sin integración con un LLM real.
- Sin notificaciones automáticas (alertas por correo, WhatsApp o push).
- Sin pasarela de pagos en soles (`S/`).

**Camino propuesto a producción:**

- Base de datos PostgreSQL / Supabase con políticas RLS (Row Level Security).
- Almacenamiento en nube (Storage) para certificados regulatorios y evidencias de servicio.
- Edge Function / API serverless para lógica de negocio, triaje asistido e integraciones seguras.
- Cron programado para monitoreo y alertas automáticas de vencimientos (preventivos, ITSE, Pozo a Tierra, Extintores).
- Integración con una pasarela de pagos peruana para cobros y reservas en `S/`.

## Stack técnico

- React 19 y TypeScript
- Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Framer Motion, Recharts, Lucide React y `qrcode.react`
- Despliegue SPA en Vercel

## Estructura del proyecto

```text
src/
├── assets/         # Recursos gráficos optimizados (fondo de estudio WebP del Hero)
├── components/
│   ├── app/        # Dashboard, Marketplace, vista QR y triaje de fallas
│   ├── landing/    # Secciones de la landing comercial y precios
│   ├── modals/     # Registro de equipos, agendamiento, sticker QR y reporte ITSE
│   └── ui/         # Componentes base reutilizables
├── config/         # Configuración de marca, moneda y contacto
├── context/        # Estado global, enrutamiento SPA y persistencia en localStorage
├── data/           # Datos semilla de equipos, técnicos y certificados
├── lib/            # Utilidades de fechas, clases CSS y descarga de QR (SVG/PNG)
└── types/          # Definiciones de tipos TypeScript
```

## Desarrollo local

Requisitos: Node.js 20 o superior.

```bash
npm install
npm run dev
```

Verificación de tipos y compilación de producción:

```bash
npm run build
npm run preview
```

## Licencia

Este proyecto se distribuye bajo la licencia ISC. Consulta el archivo [LICENSE](LICENSE) para más detalles.
