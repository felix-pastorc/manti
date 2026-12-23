import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  Play,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import heroStudioBackdrop from '../../assets/hero-studio-backdrop.webp';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { daysUntilDate, formatCountdownLabel, formatShortDateES } from '../../lib/dates';
import { buildEquipmentQrUrl } from '../../lib/qrDownload';
import { Button } from '../ui/Button';

export const HeroSection: React.FC = () => {
  const { equipments, navigateToApp, navigateToQr } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Hero background cursor spotlight (percent coordinates, zero re-renders)
  const heroSpotX = useMotionValue(72);
  const heroSpotY = useMotionValue(36);
  const heroSpotOpacity = useMotionValue(0);
  const smoothHeroSpotOpacity = useSpring(heroSpotOpacity, { stiffness: 180, damping: 28 });

  // 3D studio stage tilt & specular glass reflection
  const pointerNormX = useMotionValue(0); // -0.5 to 0.5
  const pointerNormY = useMotionValue(0); // -0.5 to 0.5
  const stageSpotX = useMotionValue(68);
  const stageSpotY = useMotionValue(28);
  const stageHoverOpacity = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 24, mass: 0.6 };
  const smoothNormX = useSpring(pointerNormX, springConfig);
  const smoothNormY = useSpring(pointerNormY, springConfig);
  const smoothStageHover = useSpring(stageHoverOpacity, { stiffness: 220, damping: 30 });

  const rotateX = useTransform(smoothNormY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(smoothNormX, [-0.5, 0.5], [-6.5, 6.5]);

  // Distinct HUD parallax depths (desktop only)
  const hudTopX = useTransform(smoothNormX, [-0.5, 0.5], [-10, 10]);
  const hudTopY = useTransform(smoothNormY, [-0.5, 0.5], [-8, 8]);
  const hudBottomLeftX = useTransform(smoothNormX, [-0.5, 0.5], [12, -12]);
  const hudBottomLeftY = useTransform(smoothNormY, [-0.5, 0.5], [9, -9]);
  const hudMidRightX = useTransform(smoothNormX, [-0.5, 0.5], [-8, 8]);
  const hudMidRightY = useTransform(smoothNormY, [-0.5, 0.5], [7, -7]);

  const heroSpotlightBg = useMotionTemplate`radial-gradient(560px circle at ${heroSpotX}% ${heroSpotY}%, rgba(79, 70, 229, 0.14), rgba(16, 185, 129, 0.06) 40%, transparent 72%)`;
  const stageGlareBg = useMotionTemplate`radial-gradient(380px circle at ${stageSpotX}% ${stageSpotY}%, rgba(255, 255, 255, 0.14), rgba(99, 102, 241, 0.11) 36%, transparent 70%)`;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setCanTilt(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const interactiveEnabled = canTilt && !prefersReducedMotion;

  const handleSectionMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!interactiveEnabled || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    heroSpotX.set(((e.clientX - rect.left) / rect.width) * 100);
    heroSpotY.set(((e.clientY - rect.top) / rect.height) * 100);
    heroSpotOpacity.set(1);
  };

  const handleSectionLeave = () => {
    heroSpotOpacity.set(0);
  };

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactiveEnabled || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    pointerNormX.set(rx - 0.5);
    pointerNormY.set(ry - 0.5);
    stageSpotX.set(rx * 100);
    stageSpotY.set(ry * 100);
    stageHoverOpacity.set(1);
  };

  const handleStageLeave = () => {
    pointerNormX.set(0);
    pointerNormY.set(0);
    stageHoverOpacity.set(0);
  };

  const heroEq = equipments.find((e) => e.id === 'EQ-042') ?? equipments[0];
  const heroId = heroEq?.id ?? 'EQ-042';
  const daysLeft = heroEq ? daysUntilDate(heroEq.nextMaintenanceDate) : 24;
  const qrUrl = buildEquipmentQrUrl(heroId);
  const healthScore = heroEq?.healthScore ?? 94;

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleSectionMove}
      onMouseLeave={handleSectionLeave}
      className="relative overflow-hidden border-b border-slate-200/70 bg-[#F8FAFC] pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24 dark:border-slate-800/70 dark:bg-[#090D16]"
    >
      {/* Architectural grid + ambient light */}
      <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_top,black_38%,transparent_88%)]" />
      <div className="pointer-events-none absolute -top-28 right-0 h-[440px] w-[440px] rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/18" />
      <div className="pointer-events-none absolute bottom-0 -left-24 h-[340px] w-[340px] rounded-full bg-emerald-500/6 blur-3xl dark:bg-emerald-500/10" />

      {/* Interactive cursor spotlight across hero (desktop only) */}
      {interactiveEnabled && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: heroSpotlightBg,
            opacity: smoothHeroSpotOpacity,
          }}
        />
      )}

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Column — Original High-Impact Value Proposition */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="min-w-0 lg:col-span-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs backdrop-blur-md dark:border-indigo-400/25 dark:bg-slate-900/85 dark:text-slate-200">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
            <span>Trazabilidad QR + Red de Técnicos Verificados</span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.07] dark:text-white">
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
              className="group relative h-12 overflow-hidden px-6 text-sm shadow-lg shadow-slate-900/15 dark:shadow-indigo-950/50"
              onClick={() => navigateToApp('dashboard')}
            >
              <span className="relative z-10 inline-flex items-center gap-2">
                Probar Plataforma
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </span>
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
                <p className="font-mono text-lg font-bold tracking-tight text-slate-900 tabular-nums sm:text-xl dark:text-white">
                  {item.value}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Column — Dark Studio 3D QR Scanner Stage + Floating HUD Layers */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-w-0 lg:col-span-6"
        >
          {/* Perspective container with safe padding for parallax HUDs */}
          <div
            ref={stageRef}
            onMouseMove={handleStageMove}
            onMouseLeave={handleStageLeave}
            className="relative sm:px-3 sm:py-4"
            style={{ perspective: '1200px' }}
          >
            {/* Floating HUD 1 — Top Right (Desktop Parallax) */}
            <motion.div
              aria-hidden="true"
              style={interactiveEnabled ? { x: hudTopX, y: hudTopY } : undefined}
              className="pointer-events-none absolute top-0 right-1 z-20 hidden items-center gap-2 rounded-full border border-emerald-400/35 bg-[#0A1020]/92 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:inline-flex"
            >
              <span className="relative flex h-2 w-2">
                {!prefersReducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-65" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span className="tabular-nums">Escaneo en vivo · Salud {healthScore}%</span>
            </motion.div>

            {/* 3D Tilted Dark Studio Stage Card (always dark studio finish in light & dark modes) */}
            <motion.div
              style={
                interactiveEnabled
                  ? {
                      rotateX,
                      rotateY,
                      transformStyle: 'preserve-3d',
                    }
                  : undefined
              }
              className="relative overflow-hidden rounded-3xl border border-slate-700/75 bg-[#080D1A] text-white shadow-[0_28px_70px_-16px_rgba(15,23,42,0.42)] ring-1 ring-white/10 dark:border-slate-700/70 dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.8)]"
            >
              {/* Layer 0: Photorealistic industrial brushed metal backdrop */}
              <img
                src={heroStudioBackdrop}
                alt=""
                aria-hidden="true"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060A14]/82 via-[#0B1222]/45 to-[#060A14]/88"
              />

              {/* Subtle technical ambient glow inside studio */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-16 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-emerald-500/12 blur-3xl"
              />

              {/* Layer 1: Crystalline cursor reflection glare */}
              {interactiveEnabled && (
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10"
                  style={{
                    background: stageGlareBg,
                    opacity: smoothStageHover,
                  }}
                />
              )}

              {/* Content inside studio stage */}
              <div className="relative z-10 p-5 sm:p-6">
                {/* Studio Top Telemetry Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <ScanLine className="h-4 w-4 text-emerald-400" strokeWidth={1.75} />
                    <span className="font-mono text-[10px] font-semibold tracking-widest text-slate-300 uppercase">
                      Escáner QR en vivo · Cajamarca
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-indigo-400/35 bg-indigo-500/20 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-200 tabular-nums">
                      {heroId}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Óptimo
                    </span>
                  </div>
                </div>

                {/* Main Scanner Grid: Physical Real QR Plaque + Telemetry */}
                <div className="mt-5 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
                  {/* Real SVG QR Plaque with Optical Viewfinder & Laser Sweep */}
                  <div className="flex justify-center sm:col-span-5">
                    <div className="relative rounded-2xl p-2.5">
                      {/* Viewfinder corner brackets */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 left-0 h-5 w-5 rounded-tl-xl border-t-2 border-l-2 border-emerald-400/90"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 right-0 h-5 w-5 rounded-tr-xl border-t-2 border-r-2 border-emerald-400/90"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 rounded-bl-xl border-b-2 border-l-2 border-emerald-400/90"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-0 bottom-0 h-5 w-5 rounded-br-xl border-r-2 border-b-2 border-emerald-400/90"
                      />

                      {/* White physical industrial sticker */}
                      <div className="relative overflow-hidden rounded-xl bg-white p-2.5 shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
                        <div className="mb-1.5 flex items-center justify-between border-b border-slate-100 pb-1">
                          <span className="font-mono text-[9px] font-bold tracking-wider text-slate-900">
                            {BRAND.name}
                          </span>
                          <span className="font-mono text-[8px] font-semibold tracking-wider text-indigo-600 uppercase">
                            Control QR
                          </span>
                        </div>

                        <div className="relative overflow-hidden rounded-lg">
                          <QRCodeSVG
                            value={qrUrl}
                            size={132}
                            level="M"
                            marginSize={1}
                            bgColor="#FFFFFF"
                            fgColor="#0F172A"
                            title={`Código QR en vivo para ${heroId}`}
                          />

                          {/* Optical laser beam sweep (GPU transform only) */}
                          {!prefersReducedMotion && (
                            <div
                              aria-hidden="true"
                              className="qr-laser-line pointer-events-none absolute inset-x-0 top-0"
                            >
                              <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_2px_rgba(52,211,153,0.75)]" />
                              <div className="h-5 w-full bg-gradient-to-b from-emerald-400/20 to-transparent" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Asset Telemetry Readout */}
                  <div className="space-y-3.5 sm:col-span-7">
                    <div>
                      <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                        Electrobomba Cisterna - {heroId}
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-300/90">
                        {heroEq?.brandModel ?? 'Pedrollo PKm 100'} · Hotel Centro Cajamarca
                      </p>
                    </div>

                    {/* Health Bar */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-sm">
                      <div className="flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                          <Activity className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
                          Indicador de salud
                        </span>
                        <span className="font-mono font-bold text-emerald-300 tabular-nums">
                          {healthScore}%
                        </span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={prefersReducedMotion ? false : { width: 0 }}
                          animate={{ width: `${healthScore}%` }}
                          transition={{ duration: 0.9, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-teal-400 to-emerald-400"
                        />
                      </div>
                    </div>

                    {/* Next Preventive */}
                    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 backdrop-blur-sm">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-300">
                          <CalendarClock className="h-3.5 w-3.5 text-indigo-300" strokeWidth={1.75} />
                          Próximo preventivo
                        </span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {formatShortDateES(heroEq?.nextMaintenanceDate ?? '')}
                        </span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] font-medium text-indigo-300 tabular-nums">
                        {formatCountdownLabel(daysLeft)} · Cada {heroEq?.frequencyDays ?? 90} días
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-300">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" strokeWidth={1.75} />
                      <span>Último técnico: Rosa Chávez (Homologada SCTR)</span>
                    </div>
                  </div>
                </div>

                {/* Compact integrated HUD strip on mobile only (prevents overflow-x at 360px) */}
                <div className="mt-4 grid grid-cols-2 gap-2 sm:hidden">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px]">
                    <p className="font-semibold text-white">ITSE / Defensa Civil</p>
                    <p className="font-mono text-[10px] text-emerald-300">PDF al día</p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px]">
                    <p className="font-semibold text-white">Trazabilidad QR</p>
                    <p className="font-mono text-[10px] text-indigo-300 tabular-nums">
                      Salud {healthScore}%
                    </p>
                  </div>
                </div>

                {/* Primary Interactive CTA inside Dark Studio Stage */}
                <div className="mt-5 border-t border-white/10 pt-4">
                  <Button
                    variant="indigo"
                    fullWidth
                    size="lg"
                    className="group justify-between px-4 shadow-lg shadow-indigo-600/25"
                    onClick={() => navigateToQr(heroId)}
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
              </div>
            </motion.div>

            {/* Floating HUD Dock — 2 Parallax Glass Cards cleanly below stage (zero overlap) */}
            <div className="mt-3.5 hidden grid-cols-2 gap-3 sm:grid">
              <motion.div
                style={interactiveEnabled ? { x: hudBottomLeftX, y: hudBottomLeftY } : undefined}
                className="flex items-center gap-3 rounded-2xl border border-slate-700/60 bg-[#0A1020]/95 px-3.5 py-2.5 text-left text-white shadow-[0_14px_30px_-10px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/12 dark:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.65)]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 ring-1 ring-indigo-400/30">
                  <FileCheck2 className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold leading-tight text-white">
                    ITSE / Defensa Civil
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-emerald-300">
                    Expediente PDF al día
                  </p>
                </div>
              </motion.div>

              <motion.div
                style={interactiveEnabled ? { x: hudMidRightX, y: hudMidRightY } : undefined}
                className="flex items-center gap-3 rounded-2xl border border-slate-700/60 bg-[#0A1020]/95 px-3.5 py-2.5 text-left text-white shadow-[0_14px_30px_-10px_rgba(15,23,42,0.35)] backdrop-blur-xl dark:border-white/12 dark:shadow-[0_14px_30px_-10px_rgba(0,0,0,0.65)]"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                  <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold leading-tight text-white">
                    Técnico SCTR Verificado
                  </p>
                  <p className="mt-0.5 truncate font-mono text-[10px] text-slate-300">
                    Rosa Chávez · Cajamarca
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Bottom prompt below studio stage (adapts smoothly to light & dark theme) */}
            <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/85 px-4 py-2.5 text-xs text-slate-600 shadow-xs backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85 dark:text-slate-300">
              <span>¿Ya tienes un equipo?</span>
              <button
                type="button"
                onClick={() => navigateToApp('dashboard')}
                className="font-semibold text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer"
              >
                Crear sticker QR gratis →
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
