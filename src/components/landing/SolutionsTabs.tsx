import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Building2, CheckCircle2, Home, QrCode, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

type SolutionSegment = 'mypes' | 'hogares';

const SOLUTIONS_CONTENT: Record<
  SolutionSegment,
  {
    badge: string;
    title: string;
    description: string;
    checklist: string[];
    ctaLabel: string;
    targetTab: 'dashboard' | 'marketplace';
    mockupTitle: string;
    mockupSubtitle: string;
    items: Array<{ code: string; name: string; status: 'optimal' | 'upcoming' | 'critical'; detail: string }>;
  }
> = {
  mypes: {
    badge: 'Hoteles · Clínicas · Restaurantes · Colegios',
    title: 'Evita paradas inesperadas y supera inspecciones ITSE / SUNAFIL',
    description:
      'Supervisa electrobombas, tableros trifásicos, pozos a tierra, sistemas DVR CCTV y PCs de caja desde un solo panel, con técnicos Nivel 2 homologados (SCTR + Factura/RHE).',
    checklist: [
      'Prueba gratis 3 equipos QR por 60 días y 0% comisión a técnicos',
      'Semáforo ITSE (Certificado bienal, Pozo a Tierra anual, Extintores)',
      'Reporte PDF auditable para Defensa Civil y SUNAFIL con constancias SCTR',
      'Triaje con IA y envío directo de reportes técnicos por WhatsApp',
    ],
    ctaLabel: 'Abrir Dashboard MYPE',
    targetTab: 'dashboard',
    mockupTitle: 'Hotel Centro & Clínica Los Incas',
    mockupSubtitle: 'Activos críticos ITSE · Cajamarca',
    items: [
      { code: 'EQ-042', name: 'Electrobomba Cisterna 2HP', status: 'optimal', detail: 'Salud 94% · En 24d' },
      { code: 'EQ-018', name: 'Sistema DVR 8 Cámaras CCTV', status: 'upcoming', detail: 'Preventivo en 5d' },
      { code: 'EQ-007', name: 'Pozo a Tierra Colegio', status: 'critical', detail: 'Vencido -3d (ITSE)' },
    ],
  },
  hogares: {
    badge: 'Electricidad · Gasfitería · Redes CCTV · Soporte PC',
    title: 'Cuida los equipos de tu hogar gratis con técnicos DNI + CUL verificados',
    description:
      'Registra gratis los equipos clave de tu casa, usa el triaje IA si algo falla y solicita técnicos Nivel 1 verificados con DNI y Certificado Único Laboral (MTPE).',
    checklist: [
      'Gratis siempre para familias en Cajamarca y todo el Perú',
      'Técnicos Nivel 1 con Verificado DNI + CUL (MTPE) vigente',
      'Tarifas base transparentes desde S/ 35 antes de confirmar la visita',
      'Garantía digital de 60 a 120 días registrada en la ficha del equipo',
    ],
    ctaLabel: 'Explorar Técnicos para Hogar',
    targetTab: 'marketplace',
    mockupTitle: 'Hogar Familia Villanueva',
    mockupSubtitle: 'Urb. Horacio Zeballos · Cajamarca',
    items: [
      { code: 'EQ-104', name: 'Terma a Gas Sole 10L', status: 'optimal', detail: 'Limpieza al día · 91%' },
      { code: 'HOG-02', name: 'Llave Diferencial Hogar', status: 'optimal', detail: 'Nivel 1 DNI+CUL · 96%' },
      { code: 'HOG-03', name: 'Laptop & Wi-Fi Mesh', status: 'upcoming', detail: 'Revisión recomendada' },
    ],
  },
};

export const SolutionsTabs: React.FC = () => {
  const [segment, setSegment] = useState<SolutionSegment>('mypes');
  const { navigateToApp, navigateToQr } = useApp();
  const data = SOLUTIONS_CONTENT[segment];

  return (
    <section
      id="soluciones"
      className="scroll-mt-16 border-b border-slate-200/70 bg-white py-20 sm:py-24 dark:border-slate-800/70 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center text-center">
          <span className="font-mono text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Soluciones Adaptables
          </span>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Un solo estándar de confianza para negocios y hogares
          </h2>

          {/* Animated layoutId segmented tabs */}
          <div className="mt-8 inline-flex rounded-2xl border border-slate-200/90 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-slate-900">
            {[
              { id: 'mypes' as const, label: 'Para MYPES', icon: Building2 },
              { id: 'hogares' as const, label: 'Para Hogares', icon: Home },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = segment === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSegment(tab.id)}
                  className={`relative flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="solutions-tab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-white shadow-xs dark:bg-slate-800"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" strokeWidth={1.75} />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={segment}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="mt-12 grid items-center gap-8 rounded-3xl border border-slate-200/80 bg-[#F8FAFC] p-6 sm:p-10 lg:grid-cols-12 dark:border-slate-800 dark:bg-slate-900/60"
          >
            {/* Copy + Checklist */}
            <div className="min-w-0 lg:col-span-7">
              <Badge tone="indigo" className="max-w-full whitespace-normal text-left">
                {data.badge}
              </Badge>
              <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                {data.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {data.description}
              </p>

              <ul className="mt-6 space-y-3">
                {data.checklist.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-200"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  className="group"
                  onClick={() =>
                    navigateToApp(
                      data.targetTab,
                      undefined,
                      segment === 'hogares' ? { level: 1 } : undefined
                    )
                  }
                >
                  {data.ctaLabel}
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    strokeWidth={1.75}
                  />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => navigateToQr(segment === 'mypes' ? 'EQ-042' : 'EQ-104')}
                >
                  <QrCode className="h-4 w-4 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
                  Ver ficha ejemplo
                </Button>
              </div>
            </div>

            {/* Schematic Mockup Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      {data.mockupTitle}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {data.mockupSubtitle}
                    </p>
                  </div>
                  <ShieldCheck className="h-5 w-5 text-emerald-500" strokeWidth={1.75} />
                </div>

                <div className="mt-4 space-y-2.5">
                  {data.items.map((item) => (
                    <div
                      key={item.code}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {item.code} · {item.detail}
                        </p>
                      </div>
                      <Badge tone={item.status} dot>
                        {item.status === 'optimal'
                          ? 'Óptimo'
                          : item.status === 'upcoming'
                          ? 'Próximo'
                          : 'Atención'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
