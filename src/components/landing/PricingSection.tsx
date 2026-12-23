import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface PlanDef {
  id: string;
  name: string;
  description: string;
  monthlyPEN: number;
  subNote?: string;
  popular?: boolean;
  promoBanner?: string;
  features: string[];
  ctaLabel: string;
}

const PLANS: PlanDef[] = [
  {
    id: 'hogares',
    name: 'Hogares',
    description: 'Gratis siempre para familias en Cajamarca y Perú que buscan técnicos confiables.',
    monthlyPEN: 0,
    subNote: 'Gratis siempre · Sin tarjeta',
    features: [
      'Equipos del hogar con ficha QR y recordatorios',
      'Técnicos Nivel 1: Verificado DNI + CUL (MTPE)',
      'Triaje rápido con IA y envío por WhatsApp',
      'Tarifas transparentes desde S/ 35 y garantía digital',
    ],
    ctaLabel: 'Usar Gratis en Hogar',
  },
  {
    id: 'itse-esencial',
    name: 'Plan Esencial ITSE',
    description: 'Cumplimiento preventivo y alertas legales para comercios, clínicas y restaurantes.',
    monthlyPEN: 49,
    features: [
      'Hasta 25 equipos con sticker QR descargable',
      'Semáforo ITSE (Certificado, Pozo a Tierra, Extintores)',
      'Exportación Reporte PDF (ITSE / SUNAFIL)',
      'Acceso a técnicos Nivel 2 Homologados SCTR + Factura/RHE',
    ],
    ctaLabel: 'Probar Plan Esencial',
  },
  {
    id: 'empresa-40',
    name: 'Plan Empresa 4.0',
    description: 'Para MYPES y empresas con operación continua que exigen cero paradas y 0% comisión.',
    monthlyPEN: 95,
    popular: true,
    promoBanner: 'Prueba gratis 3 equipos QR por 60 días · 0% comisión a técnicos',
    features: [
      'Prueba gratis 3 equipos QR por 60 días sin compromiso',
      '0% comisión a técnicos homologados (SCTR + Factura/RHE)',
      'Triaje con IA + alertas automáticas por WhatsApp',
      'Historial auditable ilimitado para ITSE / SUNAFIL',
    ],
    ctaLabel: 'Activar Prueba 60 Días',
  },
];

export const PricingSection: React.FC = () => {
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly');
  const { navigateToApp, openInfoModal, showToast } = useApp();

  const handleSelectPlan = (plan: PlanDef) => {
    if (plan.id === 'empresa-40') {
      openInfoModal({
        title: `${plan.name} · ${BRAND.name}`,
        subtitle: 'Prueba gratis 3 equipos QR por 60 días · 0% comisión a técnicos',
        badge: 'Más popular · Empresas Cajamarca',
        content:
          'Activa tus primeros 3 equipos críticos con sticker QR por 60 días sin costo y coordina directamente con técnicos Nivel 2 homologados (SCTR + Factura/RHE) sin sobrecargos de comisión.',
        highlights: [
          '3 equipos QR activos gratis durante 60 días',
          '0% comisión a técnicos en órdenes coordinadas desde la plataforma',
          'Reporte PDF instantáneo para inspecciones ITSE / SUNAFIL',
        ],
        actionLabel: 'Probar Dashboard Empresa 4.0',
        onAction: () => navigateToApp('dashboard'),
      });
      return;
    }

    showToast({
      title: `${plan.name} seleccionado`,
      description: 'Ingresando a la plataforma interactiva para probarlo en vivo.',
      variant: 'success',
    });
    navigateToApp(plan.id === 'hogares' ? 'marketplace' : 'dashboard', undefined, {
      level: plan.id === 'hogares' ? 1 : 2,
    });
  };

  return (
    <section
      id="precios"
      className="scroll-mt-16 border-b border-slate-200/70 bg-[#F8FAFC] py-20 sm:py-24 dark:border-slate-800/70 dark:bg-[#090D16]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Precios Transparentes en Soles
          </span>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Hogares gratis siempre. MYPES protegidas ante ITSE y SUNAFIL.
          </h2>

          {/* Monthly / Annual toggle */}
          <div className="mt-7 inline-flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-white p-1.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                billing === 'monthly'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              {billing === 'monthly' && (
                <motion.span
                  layoutId="pricing-toggle"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              )}
              <span className="relative z-10">Mensual</span>
            </button>

            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                billing === 'annual'
                  ? 'text-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              {billing === 'annual' && (
                <motion.span
                  layoutId="pricing-toggle"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              )}
              <span className="relative z-10">Anual</span>
              <span className="relative z-10 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                -20%
              </span>
            </button>
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan, index) => {
            const finalPrice =
              billing === 'annual' ? Math.round(plan.monthlyPEN * 0.8) : plan.monthlyPEN;
            const annualSavings = (plan.monthlyPEN - Math.round(plan.monthlyPEN * 0.8)) * 12;

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.25, delay: index * 0.04 }}
                className={`relative flex flex-col justify-between rounded-2xl border p-6 sm:p-8 ${
                  plan.popular
                    ? 'border-indigo-500/60 bg-white shadow-[0_12px_36px_rgba(79,70,229,0.10)] dark:border-indigo-500/50 dark:bg-slate-900'
                    : 'border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900/80'
                }`}
              >
                <div>
                  {plan.popular && (
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <Badge tone="indigo">
                        <Sparkles className="h-3 w-3" strokeWidth={1.75} />
                        Más popular
                      </Badge>
                      <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        0% comisión técnicos
                      </span>
                    </div>
                  )}

                  <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {plan.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm dark:text-slate-400">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="font-mono text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {BRAND.currency} {finalPrice}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      / mes
                    </span>
                  </div>

                  {billing === 'annual' && plan.monthlyPEN > 0 ? (
                    <p className="mt-1 font-mono text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      Facturado anualmente · Ahorras {BRAND.currency} {annualSavings}/año
                    </p>
                  ) : (
                    <p className="mt-1 font-mono text-xs text-slate-400">
                      {plan.subNote ?? 'Incluye facturación electrónica RUC'}
                    </p>
                  )}

                  {plan.promoBanner && (
                    <div className="mt-4 rounded-xl border border-indigo-500/20 bg-indigo-50/80 px-3 py-2 text-[11px] font-semibold text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-500/15 dark:text-indigo-300">
                      {plan.promoBanner}
                    </div>
                  )}

                  <ul className="mt-6 space-y-3 border-t border-slate-100 pt-6 dark:border-slate-800">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                          strokeWidth={1.75}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8">
                  <Button
                    variant={plan.popular ? 'indigo' : 'outline'}
                    fullWidth
                    size="lg"
                    className="group"
                    onClick={() => handleSelectPlan(plan)}
                  >
                    {plan.ctaLabel}
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
