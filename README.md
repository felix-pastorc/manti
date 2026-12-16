# MANTi

Plataforma SaaS de mantenimiento preventivo con trazabilidad por código QR y marketplace de técnicos verificados, diseñada para MYPES y hogares en Cajamarca, Perú.

Demo en vivo: https://manti-cajamarca.vercel.app

## Alcance funcional

- **Panel de activos (`/app`):** registro de equipos (`EQ-XXX`), seguimiento de estado operativo, gráficos de ahorro y monitoreo de vigencia de certificados regulatorios (ITSE, Pozo a Tierra, Extintores).
- **Trazabilidad QR (`/qr/:id`):** generación y descarga de stickers QR en formato SVG y PNG (`qrcode.react`). Al escanear un código se abre la ficha mobile-first del equipo con semáforo de salud, datos técnicos e historial cronológico de intervenciones.
- **Triaje asistido de fallas:** formulario guiado por síntomas que estima causa probable, nivel de urgencia, rango referencial de costo en soles (`S/`), especialidad requerida y mensaje prellenado para contacto por WhatsApp.
- **Marketplace de técnicos verificados (`/app/marketplace`):** directorio filtrable por especialidad y nivel de certificación — Nivel 1 para hogares y Nivel 2 para empresas con póliza SCTR vigente — con agendamiento de órdenes de servicio (`ORD-XXXX`) vinculadas al historial del equipo.
- **Reporte regulatorio ITSE / SUNAFIL:** generación de reporte imprimible en formato A4 (`@media print`) con certificados del local, inventario de equipos y respaldo SCTR de técnicos Nivel 2.

## Arquitectura actual

El proyecto opera actualmente como prototipo funcional en navegador desplegado como SPA en Vercel (`vercel.json` redirige todas las rutas a `/index.html`).

- **Enrutamiento y estado global:** gestionados en `src/context/AppContext.tsx` mediante la History API del navegador (`/`, `/app`, `/app/marketplace`, `/qr/:id`).
- **Persistencia local:** almacenamiento en `localStorage` (`manti_equipments_v2` para equipos e historial, `manti_theme_v1` para tema claro/oscuro) inicializado desde datos semilla en `src/data/seed.ts`, con opción para restaurar los datos demo desde la interfaz.

## Stack técnico

- React 19 y TypeScript
- Vite 8
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Framer Motion, Recharts, Lucide React y `qrcode.react`
- Despliegue SPA en Vercel

## Estructura del proyecto

```text
src/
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
