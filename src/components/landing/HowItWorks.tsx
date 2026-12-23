import React from 'react';
import { motion } from 'framer-motion';
import { Bell, QrCode, Wrench } from 'lucide-react';

const STEPS = [
  {
    step: '01',
    icon: QrCode,
    title: 'Registra y pega el sticker QR',
    description:
      'Da de alta tus equipos en 30 segundos, define su frecuencia de mantenimiento e imprime su etiqueta QR única.',
  },
  {
    step: '02',
    icon: Bell,
    title: 'Recibe alertas según semáforo',
    description:
      'El sistema calcula días restantes y te avisa antes de que una falla detenga tu producción o afecte tu hogar.',
  },
  {
    step: '03',
    icon: Wrench,
    title: 'Agenda técnico verificado en 1 clic',
    description:
      'Elige especialistas cercanos con tarifa transparente en S/. Al terminar, la hoja de vida QR se actualiza sola.',
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="como-funciona"
      className="scroll-mt-16 border-b border-slate-200/70 bg-[#F8FAFC] py-20 sm:py-24 dark:border-slate-800/70 dark:bg-[#090D16]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.4 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="font-mono text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Flujo en 3 pasos
          </span>
          <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            De papel perdido a trazabilidad total en minutos
          </h2>
        </motion.div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
          {/* Subtle connecting horizontal line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-slate-200 via-indigo-300 to-slate-200 md:block dark:from-slate-800 dark:via-indigo-700/60 dark:to-slate-800"
          />

          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="relative flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-[0_1px_3px_rgba(15,23,42,0.03)] dark:border-slate-800 dark:bg-slate-900/90"
              >
                <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                  <span className="absolute -top-2 -right-2 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {item.step}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
