import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Camera,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Paperclip,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { buildEquipmentQrUrl } from '../../lib/qrDownload';
import type { Equipment, Specialty } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface AiTriagePanelProps {
  equipment: Equipment;
}

interface TriageResult {
  symptom: string;
  possibleCause: string;
  urgency: 'Alta — Atención Hoy' | 'Media — 24 a 48h' | 'Preventiva Programable';
  urgencyTone: 'critical' | 'upcoming' | 'optimal';
  estimatedRatePEN: string;
  recommendedSpecialty: Specialty;
  recommendedAction: string;
}

const QUICK_CHIPS = [
  'Electrobomba no presuriza',
  'Salta llave diferencial',
  'Cámaras sin señal DVR',
  'PC de caja / POS muy lenta',
];

function analyzeSymptom(symptom: string, equipment: Equipment): TriageResult {
  const s = symptom.toLowerCase();

  if (
    s.includes('presuriz') ||
    s.includes('bomba') ||
    s.includes('agua') ||
    s.includes('cisterna') ||
    s.includes('fuga') ||
    s.includes('terma')
  ) {
    return {
      symptom,
      possibleCause:
        'Pérdida de cebado por válvula check sucia, membrana del tanque hidroneumático despresurizada o desgaste de sello mecánico.',
      urgency: 'Alta — Atención Hoy',
      urgencyTone: 'critical',
      estimatedRatePEN: 'S/ 90 – S/ 165',
      recommendedSpecialty: 'Gasfitería y Electrobombas',
      recommendedAction:
        'Desenergizar la electrobomba para evitar trabajo en seco y programar limpieza de check + calibración de presostato.',
    };
  }

  if (
    s.includes('diferencial') ||
    s.includes('llave') ||
    s.includes('corto') ||
    s.includes('tablero') ||
    s.includes('pozo') ||
    s.includes('voltaje') ||
    s.includes('chispa')
  ) {
    return {
      symptom,
      possibleCause:
        'Derivación de corriente a tierra en circuito derivado, humedad en empalmes o llave diferencial vencida (> 30 mA).',
      urgency: 'Alta — Atención Hoy',
      urgencyTone: 'critical',
      estimatedRatePEN: 'S/ 110 – S/ 220',
      recommendedSpecialty: 'Electricidad',
      recommendedAction:
        'Inspección con megóhmetro y pinza amperimétrica por electricista homologado SCTR; verificar resistencia del pozo a tierra (< 5 Ω).',
    };
  }

  if (
    s.includes('cámara') ||
    s.includes('camara') ||
    /\bdvr\b/.test(s) ||
    s.includes('señal') ||
    /\bred(es)?\b/.test(s) ||
    /\bpoe\b/.test(s) ||
    s.includes('wifi') ||
    s.includes('wi-fi')
  ) {
    return {
      symptom,
      possibleCause:
        'Fuente de poder 12V DC degradada, balun BNC sulfatado en exterior o caída de puerto PoE en switch de rack.',
      urgency: 'Media — 24 a 48h',
      urgencyTone: 'upcoming',
      estimatedRatePEN: 'S/ 85 – S/ 150',
      recommendedSpecialty: 'Redes y Cámaras CCTV',
      recommendedAction:
        'Medir voltaje en fuente centralizada, reemplazar baluns/conectores RJ45 y verificar disco de grabación para cumplimiento ITSE.',
    };
  }

  if (
    /\bpc\b/.test(s) ||
    /\bpos\b/.test(s) ||
    s.includes('laptop') ||
    s.includes('lenta') ||
    s.includes('boleta') ||
    s.includes('impresora') ||
    s.includes('sistema')
  ) {
    return {
      symptom,
      possibleCause:
        'Saturación de disco/RAM en punto de venta, sobrecalentamiento por polvo en cooler o falla en batería de respaldo UPS.',
      urgency: 'Media — 24 a 48h',
      urgencyTone: 'upcoming',
      estimatedRatePEN: 'S/ 70 – S/ 140',
      recommendedSpecialty: 'Soporte PC',
      recommendedAction:
        'Respaldo inmediato de base de datos de facturación SUNAT, mantenimiento térmico y diagnóstico SMART de disco.',
    };
  }

  return {
    symptom,
    possibleCause: `Desgaste operativo acumulado o descalibración en componente principal de ${equipment.category} (${equipment.brandModel}).`,
    urgency: equipment.hasActiveAlert ? 'Alta — Atención Hoy' : 'Media — 24 a 48h',
    urgencyTone: equipment.hasActiveAlert ? 'critical' : 'upcoming',
    estimatedRatePEN: 'S/ 80 – S/ 160',
    recommendedSpecialty: equipment.category,
    recommendedAction:
      'Inspección técnica presencial con registro fotográfico y actualización de trazabilidad QR.',
  };
}

export const AiTriagePanel: React.FC<AiTriagePanelProps> = ({ equipment }) => {
  const { navigateToApp, showToast } = useApp();
  const [expanded, setExpanded] = useState(true);
  const [symptomInput, setSymptomInput] = useState('');
  const [attachedPhotoName, setAttachedPhotoName] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<TriageResult | null>(null);
  const triageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (triageTimerRef.current !== null) {
        window.clearTimeout(triageTimerRef.current);
      }
    };
  }, []);

  const runTriage = (customText?: string) => {
    const text = (customText ?? symptomInput).trim();
    if (!text) {
      showToast({
        title: 'Describe el síntoma o elige un chip rápido',
        variant: 'warning',
      });
      return;
    }

    if (triageTimerRef.current !== null) {
      window.clearTimeout(triageTimerRef.current);
    }

    setSymptomInput(text);
    setAnalyzing(true);
    setResult(null);

    triageTimerRef.current = window.setTimeout(() => {
      const computed = analyzeSymptom(text, equipment);
      setResult(computed);
      setAnalyzing(false);
      triageTimerRef.current = null;
    }, 620);
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedPhotoName(file.name);
      showToast({
        title: 'Foto adjuntada al triaje',
        description: file.name,
        variant: 'info',
      });
    }
    e.target.value = '';
  };

  const handleSimulatePhoto = () => {
    const demoName = `evidencia-${equipment.id.toLowerCase()}.jpg`;
    setAttachedPhotoName(demoName);
    showToast({
      title: 'Foto de evidencia adjuntada',
      description: `${demoName} lista para análisis visual IA.`,
      variant: 'info',
    });
  };

  const qrUrl = buildEquipmentQrUrl(equipment.id);
  const whatsappHref = result
    ? `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
        `*[${BRAND.name}] Reporte Técnico QR*\n` +
          `• Equipo: ${equipment.id} — ${equipment.name}\n` +
          `• Ubicación: ${equipment.location}\n` +
          `• Síntoma reportado: ${result.symptom}\n` +
          `• Posible causa IA: ${result.possibleCause}\n` +
          `• Urgencia: ${result.urgency}\n` +
          `• Tarifa referencial: ${result.estimatedRatePEN}\n` +
          (attachedPhotoName ? `• Evidencia adjunta: ${attachedPhotoName}\n` : '') +
          `• Ficha QR en vivo: ${qrUrl}`
      )}`
    : '#';

  return (
    <div className="overflow-hidden rounded-2xl border border-indigo-500/25 bg-indigo-50/40 dark:border-indigo-500/30 dark:bg-indigo-950/20">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-indigo-50/70 dark:hover:bg-indigo-950/35 cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              Diagnosticar Falla con IA
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Triaje instantáneo, tarifa estimada en S/ y envío por WhatsApp
            </p>
          </div>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
        )}
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-indigo-500/15 px-4 pt-3.5 pb-4"
          >
            {/* Quick chips */}
            <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              Pruebas rápidas de falla:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => runTriage(chip)}
                  className="rounded-lg border border-indigo-500/20 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 transition-colors hover:border-indigo-500 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400 cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Free text + Simulated photo */}
            <div className="mt-3 space-y-2.5">
              <textarea
                rows={2}
                value={symptomInput}
                onChange={(e) => setSymptomInput(e.target.value)}
                placeholder="Describe qué falla o ruido presenta este equipo…"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 cursor-pointer">
                    <Camera className="h-3.5 w-3.5 text-indigo-500" strokeWidth={1.75} />
                    <span>Adjuntar foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoSelect}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={handleSimulatePhoto}
                    className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2 py-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:border-slate-700 dark:text-slate-400 cursor-pointer"
                  >
                    <Paperclip className="h-3 w-3" strokeWidth={1.75} />
                    Foto demo
                  </button>

                  {attachedPhotoName && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                      {attachedPhotoName}
                      <button
                        type="button"
                        onClick={() => setAttachedPhotoName(null)}
                        aria-label="Quitar foto"
                        className="cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>

                <Button
                  variant="indigo"
                  size="sm"
                  onClick={() => runTriage()}
                  disabled={analyzing}
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {analyzing ? 'Analizando…' : 'Analizar con IA'}
                </Button>
              </div>
            </div>

            {/* Analyzing shimmer */}
            {analyzing && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-3 rounded-xl border border-indigo-500/20 bg-white p-3.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 animate-ping rounded-full bg-indigo-500" />
                  <span>
                    Evaluando historial de <strong className="font-mono">{equipment.id}</strong> y
                    tarifario técnico de Cajamarca…
                  </span>
                </div>
              </motion.div>
            )}

            {/* Result Card */}
            {result && !analyzing && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="mt-3 space-y-3 rounded-xl border border-slate-200/90 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone={result.urgencyTone} dot>
                    <AlertTriangle className="h-3 w-3" strokeWidth={1.75} />
                    Urgencia: {result.urgency}
                  </Badge>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-900 dark:bg-slate-800 dark:text-white">
                    Estimado: {result.estimatedRatePEN}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Posible causa técnica:
                  </p>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-300">
                    {result.possibleCause}
                  </p>
                  <p className="pt-1 text-[11px] text-indigo-600 dark:text-indigo-400">
                    <strong>Acción sugerida:</strong> {result.recommendedAction}
                  </p>
                </div>

                <div className="grid gap-2 pt-1 sm:grid-cols-2">
                  <Button
                    variant="indigo"
                    size="sm"
                    fullWidth
                    onClick={() =>
                      navigateToApp('marketplace', equipment.id, {
                        specialty: result.recommendedSpecialty,
                        level: equipment.segment === 'MYPE' ? 2 : 1,
                      })
                    }
                  >
                    <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Asignar Técnico Homologado
                  </Button>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Enviar reporte por WhatsApp
                  </a>
                </div>

                <p className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <ShieldCheck className="h-3 w-3 text-emerald-500" strokeWidth={1.75} />
                  Especialidad sugerida: {result.recommendedSpecialty} · Precios referenciales Cajamarca
                </p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
