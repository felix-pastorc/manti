import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from './AppContext';
import type { ToastItem } from '../types';

const VARIANT_STYLES: Record<
  ToastItem['variant'],
  { icon: React.ReactNode; border: string; badge: string }
> = {
  success: {
    icon: <CheckCircle2 className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />,
    border: 'border-emerald-500/25 dark:border-emerald-500/30',
    badge: 'bg-emerald-500/10',
  },
  info: {
    icon: <Info className="h-4 w-4 text-indigo-500" strokeWidth={1.75} />,
    border: 'border-indigo-500/25 dark:border-indigo-500/30',
    badge: 'bg-indigo-500/10',
  },
  warning: {
    icon: <AlertTriangle className="h-4 w-4 text-amber-500" strokeWidth={1.75} />,
    border: 'border-amber-500/25 dark:border-amber-500/30',
    badge: 'bg-amber-500/10',
  },
  error: {
    icon: <XCircle className="h-4 w-4 text-red-500" strokeWidth={1.75} />,
    border: 'border-red-500/25 dark:border-red-500/30',
    badge: 'bg-red-500/10',
  },
};

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-[90] flex flex-col items-center gap-2 sm:inset-x-auto sm:top-auto sm:right-5 sm:bottom-5 sm:w-96 sm:items-end"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const style = VARIANT_STYLES[toast.variant];
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`pointer-events-auto flex w-full items-start gap-3 rounded-xl border bg-white/95 p-3.5 shadow-lg shadow-slate-900/5 backdrop-blur-md dark:bg-slate-900/95 dark:shadow-black/30 ${style.border}`}
            >
              <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.badge}`}>
                {style.icon}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Cerrar notificación"
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
