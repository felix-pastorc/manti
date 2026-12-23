import React from 'react';
import { motion } from 'framer-motion';
import { BellRing, FileBarChart2, QrCode, ShieldCheck, Star, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export const BentoFeatures: React.FC = () => {
  const { navigateToQr, navigateToApp } = useApp();

  return (
    <section
      id="funcionalidades"
      className="scroll-mt-16 border-b border-slate-200/70 bg-white py-20 sm:py-24 dark:border-slate-800/70 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <span className="font-mono text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Infraestructura Operativa
          </span>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Control técnico total sin hojas de cálculo dispersas
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
            Diseñado para que cualquier operario o miembro del hogar entienda el estado de un activo en
            tres segundos.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {/* Card 1: Digital QR Lifecycle (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4 }}
            className="min-w-0 lg:col-span-7"
          >
            <Card hoverable className="flex h-full flex-col justify-between bg-[#F8FAFC]/70 dark:bg-slate-900/80">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                    <QrCode className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToQr('EQ-042')}
                    className="font-mono text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                  >
                    Ver ficha real →
                  </button>
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Hoja de vida digital mediante QR físico
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Cada equipo recibe una etiqueta QR única e indeleble. Al escanearla con cualquier
                  celular se abre su historial técnico, repuestos cambiados y manuales operativos.
                </p>
              </div>

              {/* Embedded mini UI schematic */}
              <div className="mt-6 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      EQ-042
                    </span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Electrobomba Cisterna 2HP · Hotel Centro
                    </span>
                  </div>
                  <Badge tone="optimal" dot>
                    Historial verificado
                  </Badge>
                </div>
                <div className="mt-3 space-y-2">
                  {[
                    { code: 'ORD-2419', work: 'Calibración presostato & válvula check', cost: 'S/ 110' },
                    { code: 'ORD-2104', work: 'Cambio de sello mecánico cisterna', cost: 'S/ 145' },
                  ].map((row) => (
                    <div
                      key={row.code}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs dark:bg-slate-900"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="shrink-0 font-mono font-medium text-slate-400">
                          {row.code}
                        </span>
                        <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                          {row.work}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono font-semibold text-slate-900 dark:text-white">
                        {row.cost}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Card 2: Smart Preventive Semaphore Alerts (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="min-w-0 lg:col-span-5"
          >
            <Card hoverable className="flex h-full flex-col justify-between bg-[#F8FAFC]/70 dark:bg-slate-900/80">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                  <BellRing className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Alertas preventivas inteligentes
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Semáforo automático por frecuencia de uso: verde cuando está al día, ámbar 14 días
                  antes y rojo al detectar atraso o falla.
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                {[
                  { id: 'EQ-023', name: 'Tablero Trifásico Clínica Dental', tone: 'optimal' as const, label: 'En 112 días' },
                  { id: 'EQ-018', name: 'Sistema DVR 8 Cámaras Restaurante', tone: 'upcoming' as const, label: 'En 5 días' },
                  { id: 'EQ-007', name: 'Pozo a Tierra Colegio Santa Rosa', tone: 'critical' as const, label: 'Vencido -3d' },
                ].map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">{item.id}</p>
                    </div>
                    <Badge tone={item.tone} dot>
                      <span className="font-mono">{item.label}</span>
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Card 3: Marketplace of Verified Technicians (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="min-w-0 lg:col-span-5"
          >
            <Card hoverable className="flex h-full flex-col justify-between bg-[#F8FAFC]/70 dark:bg-slate-900/80">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateToApp('marketplace')}
                    className="font-mono text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400 cursor-pointer"
                  >
                    Explorar red →
                  </button>
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Marketplace con identidad verificada
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Contrata especialistas locales con DNI validado en RENIEC, reseñas reales de otros
                  negocios y tarifa base transparente.
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-950/70">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-indigo-900 text-xs font-bold text-white">
                      MP
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">
                        Miguel Paredes
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Electricidad · Nivel 2 SCTR
                      </p>
                    </div>
                  </div>
                  <Badge tone="indigo">SCTR + Factura</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" strokeWidth={1.75} />
                    5.0 (209 trabajos)
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    Visita S/ 55
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Card 4: Savings Reports & Warranties (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="min-w-0 lg:col-span-7"
          >
            <Card hoverable className="flex h-full flex-col justify-between bg-[#F8FAFC]/70 dark:bg-slate-900/80">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  <FileBarChart2 className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Reportes de ahorro y control de garantías
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Compara cuánto inviertes en prevención frente al costo de reparaciones correctivas
                  evitadas y mantén vigentes las garantías de cada servicio técnico.
                </p>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Correctivo evitado (6m)
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    S/ 8,160
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Inversión preventiva
                  </p>
                  <p className="mt-1 font-mono text-xl font-bold text-slate-900 dark:text-white">
                    S/ 2,105
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-950/70">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Garantías activas
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xl font-bold text-indigo-600 dark:text-indigo-400">
                    <Wrench className="h-4 w-4" strokeWidth={1.75} />
                    90 días
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
