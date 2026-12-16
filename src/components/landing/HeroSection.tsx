import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../../context/AppContext';
import { buildEquipmentQrUrl } from '../../lib/qrDownload';
import { daysUntilDate, formatCountdownLabel, formatShortDateES } from '../../lib/dates';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export const HeroSection: React.FC = () => {
  const { equipments, navigateToApp, navigateToQr } = useApp();

  const heroEq = equipments.find((e) => e.id === 'EQ-042') ?? equipments[0];
  const daysLeft = heroEq ? daysUntilDate(heroEq.nextMaintenanceDate) : 24;
  const qrUrl = buildEquipmentQrUrl(heroEq?.id ?? 'EQ-042');

  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-[#F8FAFC] pt-14 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28 dark:border-slate-800/70 dark:bg-[#090D16]">
      {/* Subtle linear architectural grid */}
      <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[420px] rounded-full bg-indigo-500/8 blur-3xl dark:bg-indigo-500/15" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Column */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-md dark:border-indigo-400/25 dark:bg-slate-900/80 dark:text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
            <span>Trazabilidad QR + Red de Técnicos Verificados</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-white">
            Cada equipo con su{' '}
            <span className="bg-gradient-to-r from-[#0F172A] via-indigo-700 to-[#4F46E5] bg-clip-text text-transparent dark:from-white dark:via-indigo-300 dark:to-indigo-400">
              hoja de vida QR
            </span>{' '}
            y técnico confiable a un escaneo.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Centraliza el mantenimiento preventivo de tu MYPE u hogar en Perú, evita reparaciones
            costosas de emergencia y agenda especialistas con identidad verificada y tarifas claras en{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">S/</span>.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              variant="primary"
              size="lg"
              className="group h-12 px-6 text-sm"
              onClick={() => navigateToApp('dashboard')}
            >
              Probar Plataforma
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Button>

            <Button
              variant="outline"
              size="lg"
              className="h-12 px-5 text-sm"
              onClick={() => navigateToApp('marketplace')}
            >
              <Play className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
              Ver Demo Interactiva
            </Button>
          </div>

          {/* Trust metrics bar */}
          <div className="mt-10 grid grid-cols-2 gap-4 border-t border-slate-200/80 pt-7 sm:grid-cols-4 dark:border-slate-800">
            {[
              { value: '+1,240', label: 'Equipos con QR activo' },
              { value: '38%', label: 'Ahorro frente a fallas' },
              { value: '100%', label: 'Técnicos con DNI verificado' },
              { value: 'S/ 40', label: 'Visita técnica desde' },
            ].map((item) => (
              <div key={item.label}>
                <p className="font-mono text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                  {item.value}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column — Floating Interactive Live QR Asset Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="relative lg:col-span-5"
        >
          {/* Floating glass badge top-right */}
          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-4 right-2 z-10 hidden items-center gap-2 rounded-full border border-emerald-500/25 bg-white/85 px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-lg shadow-slate-900/5 backdrop-blur-md sm:inline-flex dark:bg-slate-900/85 dark:text-emerald-300"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Escaneo en vivo · Trazabilidad OK
          </motion.div>

          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_12px_40px_rgba(15,23,42,0.08)] sm:p-6 dark:border-slate-800 dark:bg-slate-900/95 dark:shadow-[0_16px_44px_rgba(0,0,0,0.45)]"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    {heroEq?.id ?? 'EQ-042'}
                  </span>
                  <Badge tone="optimal" dot>
                    Estado Óptimo
                  </Badge>
                </div>
                <h2 className="mt-2 text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                  Electrobomba Cisterna - {heroEq?.id ?? 'EQ-042'}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {heroEq?.brandModel ?? 'Pedrollo PKm 100'} · Hotel Centro Cajamarca
                </p>
              </div>
              <QrCode className="h-5 w-5 shrink-0 text-slate-400" strokeWidth={1.75} />
            </div>

            {/* Live QR + Health Metrics */}
            <div className="mt-5 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
              <div className="flex justify-center sm:col-span-5">
                <div className="rounded-xl border border-slate-200/90 bg-white p-2.5 shadow-xs">
                  <QRCodeSVG
                    value={qrUrl}
                    size={128}
                    level="M"
                    marginSize={2}
                    bgColor="#FFFFFF"
                    fgColor="#0F172A"
                    title="Código QR en vivo para EQ-042"
                  />
                </div>
              </div>

              <div className="space-y-3.5 sm:col-span-7">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
                      <Activity className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
                      Indicador de salud
                    </span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {heroEq?.healthScore ?? 94}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${heroEq?.healthScore ?? 94}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                      <CalendarClock className="h-3.5 w-3.5 text-indigo-500" strokeWidth={1.75} />
                      Próximo preventivo
                    </span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      {formatShortDateES(heroEq?.nextMaintenanceDate ?? '')}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                    {formatCountdownLabel(daysLeft)} · Cada {heroEq?.frequencyDays ?? 90} días
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" strokeWidth={1.75} />
                  <span>Último técnico: Rosa Chávez (Homologada SCTR)</span>
                </div>
              </div>
            </div>

            {/* Interactive CTA inside Hero Card */}
            <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
              <Button
                variant="indigo"
                fullWidth
                className="group justify-between px-4"
                onClick={() => navigateToQr(heroEq?.id ?? 'EQ-042')}
              >
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  Abrir Ficha QR de EQ-042
                </span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </Button>
            </div>
          </motion.div>

          {/* Subtle bottom-left floating glass badge */}
          <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 px-4 py-2.5 text-xs text-slate-600 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
            <span>¿Ya tienes un equipo?</span>
            <button
              type="button"
              onClick={() => navigateToApp('dashboard')}
              className="font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 cursor-pointer"
            >
              Crear sticker QR gratis →
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
