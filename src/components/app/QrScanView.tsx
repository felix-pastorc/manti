import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Copy,
  FileDown,
  MapPin,
  Moon,
  QrCode,
  ShieldCheck,
  Sun,
  Wrench,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import {
  daysUntilDate,
  deriveEquipmentStatus,
  formatCountdownLabel,
  formatPEN,
  formatShortDateES,
  getStatusMeta,
} from '../../lib/dates';
import { buildEquipmentQrUrl } from '../../lib/qrDownload';
import { ItseReportModal } from '../modals/ItseReportModal';
import { Badge, statusToBadgeTone } from '../ui/Badge';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';
import { AiTriagePanel } from './AiTriagePanel';

interface QrScanViewProps {
  equipmentId: string;
}

export const QrScanView: React.FC<QrScanViewProps> = ({ equipmentId }) => {
  const {
    equipments,
    theme,
    toggleTheme,
    navigateToApp,
    navigateToQr,
    navigateToLanding,
    showToast,
  } = useApp();
  const [itseModalOpen, setItseModalOpen] = useState(false);

  const matchedEquipment = equipments.find(
    (eq) => eq.id.toLowerCase() === equipmentId.toLowerCase()
  );

  if (!matchedEquipment) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] pb-16 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
          <div className="mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 px-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateToApp('dashboard')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => navigateToLanding()}
                className="hidden text-xs font-medium text-slate-500 hover:text-slate-900 sm:inline-block dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                Inicio
              </button>
            </div>

            <BrandLogo compact />

            <div className="flex items-center gap-1.5">
              <select
                aria-label="Cambiar equipo escaneado"
                value=""
                onChange={(e) => {
                  if (e.target.value) navigateToQr(e.target.value);
                }}
                className="rounded-lg border border-slate-200/90 bg-white px-2 py-1 font-mono text-xs font-semibold text-slate-700 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="" disabled>
                  No encontrado
                </option>
                {equipments.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Cambiar tema"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
              >
                {theme === 'light' ? (
                  <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-lg px-4 pt-12 sm:pt-16"
        >
          <div className="rounded-3xl border border-slate-200/90 bg-white p-6 text-center shadow-[0_8px_30px_rgba(15,23,42,0.06)] sm:p-8 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
              <QrCode className="h-7 w-7" strokeWidth={1.75} />
            </div>
            <p className="mt-4 font-mono text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
              Código QR no encontrado
            </p>
            <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              No encontramos el equipo{' '}
              <span className="break-all font-mono text-indigo-600 dark:text-indigo-400">
                {equipmentId}
              </span>
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              El código escaneado no figura en el inventario actual de este navegador. Verifica la
              etiqueta física o explora la ficha de demostración.
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Button
                variant="indigo"
                fullWidth
                size="lg"
                onClick={() => navigateToQr(equipments.find((e) => e.id === 'EQ-042')?.id ?? equipments[0]?.id ?? 'EQ-042')}
              >
                <QrCode className="h-4 w-4" strokeWidth={1.75} />
                Ver ficha demo (EQ-042)
              </Button>
              <Button
                variant="outline"
                fullWidth
                size="lg"
                onClick={() => navigateToApp('dashboard')}
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
                Ir al Dashboard MYPE
              </Button>
            </div>
          </div>
        </motion.main>
      </div>
    );
  }

  const equipment = matchedEquipment;

  const status = deriveEquipmentStatus(equipment);
  const statusMeta = getStatusMeta(status);
  const daysLeft = daysUntilDate(equipment.nextMaintenanceDate);
  const qrUrl = buildEquipmentQrUrl(equipment.id);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      showToast({
        title: 'Enlace QR copiado',
        description: qrUrl,
        variant: 'info',
      });
    } catch {
      showToast({
        title: 'URL de ficha QR',
        description: qrUrl,
        variant: 'info',
      });
    }
  };

  const statusBannerStyles =
    status === 'optimal'
      ? 'border-emerald-500/25 bg-emerald-50/80 dark:border-emerald-500/30 dark:bg-emerald-500/10'
      : status === 'upcoming'
      ? 'border-amber-500/30 bg-amber-50/85 dark:border-amber-500/30 dark:bg-amber-500/10'
      : 'border-red-500/30 bg-red-50/85 dark:border-red-500/30 dark:bg-red-500/10';

  const statusTextColor =
    status === 'optimal'
      ? 'text-emerald-700 dark:text-emerald-300'
      : status === 'upcoming'
      ? 'text-amber-700 dark:text-amber-300'
      : 'text-red-700 dark:text-red-300';

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      {/* Compact Sticky Mobile-First Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigateToApp('dashboard')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigateToLanding()}
              className="hidden text-xs font-medium text-slate-500 hover:text-slate-900 sm:inline-block dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              Inicio
            </button>
          </div>

          <BrandLogo compact />

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Cambiar equipo escaneado"
              value={equipment.id}
              onChange={(e) => navigateToQr(e.target.value)}
              className="rounded-lg border border-slate-200/90 bg-white px-2 py-1 font-mono text-xs font-semibold text-slate-700 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {equipments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Cambiar tema"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 cursor-pointer"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile-First Centered Technical Sheet */}
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mx-auto max-w-2xl px-4 pt-5 sm:pt-8"
      >
        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
          {/* Semaphore Header */}
          <div className={`border-b px-5 py-4 sm:px-6 ${statusBannerStyles}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={statusToBadgeTone(status)} dot>
                  {statusMeta.label}
                </Badge>
                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-100">
                  {equipment.id}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                Copiar enlace
              </button>
            </div>
            <p className={`mt-2 text-xs font-semibold ${statusTextColor}`}>
              {statusMeta.description}
            </p>
          </div>

          <div className="space-y-6 p-5 sm:p-6">
            {/* Title + Mini Live QR */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
                  Hoja de Vida QR · {equipment.segment}
                </p>
                <h1 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
                  {equipment.name}
                </h1>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
                  <span>{equipment.location}</span>
                </p>
              </div>

              <div className="hidden shrink-0 rounded-xl border border-slate-200 bg-white p-1.5 sm:block">
                <QRCodeSVG
                  value={qrUrl}
                  size={64}
                  level="M"
                  marginSize={1}
                  bgColor="#FFFFFF"
                  fgColor="#0F172A"
                />
              </div>
            </div>

            {/* Countdown + Health Highlight Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <CalendarClock className="h-3.5 w-3.5 text-indigo-500" strokeWidth={1.75} />
                  Próximo Preventivo
                </div>
                <p
                  className={`mt-1.5 font-mono text-lg font-extrabold tracking-tight ${
                    daysLeft < 0
                      ? 'text-red-600 dark:text-red-400'
                      : daysLeft <= 14
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {formatCountdownLabel(daysLeft)}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  Fecha: {formatShortDateES(equipment.nextMaintenanceDate)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Activity className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
                  Salud Operativa
                </div>
                <p className="mt-1.5 font-mono text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                  {equipment.healthScore}%
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full ${
                      status === 'optimal'
                        ? 'bg-emerald-500'
                        : status === 'upcoming'
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${equipment.healthScore}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Primary CTA connecting directly to Marketplace with preselected equipment */}
            <div className="grid gap-2.5 sm:grid-cols-12">
              <Button
                variant="indigo"
                size="lg"
                fullWidth
                className="h-12 text-sm shadow-md shadow-indigo-600/20 sm:col-span-8"
                onClick={() =>
                  navigateToApp('marketplace', equipment.id, {
                    specialty: equipment.category,
                    level: equipment.segment === 'MYPE' ? 2 : 1,
                  })
                }
              >
                <Wrench className="h-4 w-4" strokeWidth={1.75} />
                Agendar Mantenimiento / Reportar Falla
              </Button>

              <Button
                variant="outline"
                size="lg"
                fullWidth
                className="h-12 text-xs sm:col-span-4"
                onClick={() => setItseModalOpen(true)}
              >
                <FileDown className="h-4 w-4 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
                PDF ITSE
              </Button>
            </div>

            {/* AI Fault Triage + WhatsApp Report */}
            <AiTriagePanel equipment={equipment} />

            {/* Technical Sheet Grid */}
            <div>
              <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                Ficha Técnica del Activo
              </h2>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/50">
                <div className="min-w-0 break-words">
                  <p className="text-slate-400">Marca / Modelo</p>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {equipment.brandModel}
                  </p>
                </div>
                <div className="min-w-0 break-words">
                  <p className="text-slate-400">Categoría</p>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-white">
                    {equipment.category}
                  </p>
                </div>
                <div className="min-w-0 break-words">
                  <p className="text-slate-400">N° de Serie</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                    {equipment.serialNumber}
                  </p>
                </div>
                <div className="min-w-0 break-words">
                  <p className="text-slate-400">Frecuencia</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                    Cada {equipment.frequencyDays} días
                  </p>
                </div>
                <div className="col-span-2 min-w-0 break-words">
                  <p className="text-slate-400">Especificación eléctrica / térmica</p>
                  <p className="mt-0.5 font-mono font-semibold text-slate-900 dark:text-white">
                    {equipment.powerSpec}
                  </p>
                </div>
              </div>
            </div>

            {/* Vertical Maintenance History Timeline */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Historial de Mantenimientos ({equipment.history.length})
                </h2>
                <span className="font-mono text-[11px] text-slate-400">Trazabilidad inmutable</span>
              </div>

              <div className="relative mt-4 space-y-5 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[9px] before:w-px before:bg-slate-200 dark:before:bg-slate-800">
                {equipment.history.map((rec, index) => (
                  <div key={rec.id} className="relative">
                    <span
                      className={`absolute top-1.5 -left-6 flex h-[19px] w-[19px] items-center justify-center rounded-full border-2 border-white dark:border-slate-900 ${
                        rec.status === 'Programado'
                          ? 'bg-indigo-600'
                          : index === 0
                          ? 'bg-emerald-500'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <CheckCircle2 className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                    </span>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-950/60">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {rec.orderCode}
                          </span>
                          <Badge
                            tone={
                              rec.status === 'Programado'
                                ? 'indigo'
                                : rec.type === 'Correctivo'
                                ? 'upcoming'
                                : 'optimal'
                            }
                          >
                            {rec.status === 'Programado' ? 'Visita Programada' : rec.type}
                          </Badge>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {rec.costPEN > 0 ? formatPEN(rec.costPEN) : 'Incluido'}
                        </span>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-200">
                        {rec.summary}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span className="inline-flex flex-wrap items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                          {rec.technicianVerified && (
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
                          )}
                          {rec.technicianName}
                          {rec.sctrVerified && (
                            <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              SCTR OK
                            </span>
                          )}
                        </span>
                        <span className="font-mono">
                          {formatShortDateES(rec.date)}
                          {rec.warrantyDays ? ` · Garantía ${rec.warrantyDays}d` : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer stamp */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-[11px] text-slate-400 sm:px-6 dark:border-slate-800 dark:bg-slate-950/50">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <QrCode className="h-3.5 w-3.5 text-indigo-500" strokeWidth={1.75} />
              Verificado por {BRAND.name}
            </span>
            <span className="font-mono">{BRAND.domain}</span>
          </div>
        </div>
      </motion.main>

      <ItseReportModal open={itseModalOpen} onClose={() => setItseModalOpen(false)} />
    </div>
  );
};
