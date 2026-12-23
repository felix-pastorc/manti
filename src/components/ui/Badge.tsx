import React from 'react';
import { cn } from '../../lib/cn';
import type { EquipmentStatus } from '../../types';

export type BadgeTone = 'optimal' | 'upcoming' | 'critical' | 'indigo' | 'neutral' | 'verified';

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  forceLight?: boolean;
  className?: string;
  children: React.ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  optimal:
    'border-emerald-500/20 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300',
  upcoming:
    'border-amber-500/25 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300',
  critical:
    'border-red-500/25 bg-red-50 text-red-700 dark:border-red-500/25 dark:bg-red-500/10 dark:text-red-300',
  indigo:
    'border-indigo-500/20 bg-indigo-50 text-indigo-700 dark:border-indigo-500/25 dark:bg-indigo-500/10 dark:text-indigo-300',
  verified:
    'border-emerald-500/25 bg-emerald-50/90 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300',
  neutral:
    'border-slate-200 bg-slate-100/80 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const LIGHT_ONLY_TONE_CLASSES: Record<BadgeTone, string> = {
  optimal: 'border-emerald-500/25 bg-emerald-50 text-emerald-700',
  upcoming: 'border-amber-500/30 bg-amber-50 text-amber-700',
  critical: 'border-red-500/30 bg-red-50 text-red-700',
  indigo: 'border-indigo-500/25 bg-indigo-50 text-indigo-700',
  verified: 'border-emerald-500/30 bg-emerald-50 text-emerald-700',
  neutral: 'border-slate-200 bg-slate-100 text-slate-700',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  optimal: 'bg-emerald-500',
  upcoming: 'bg-amber-500',
  critical: 'bg-red-500',
  indigo: 'bg-indigo-500',
  verified: 'bg-emerald-500',
  neutral: 'bg-slate-400',
};

export function statusToBadgeTone(status: EquipmentStatus): BadgeTone {
  return status;
}

export const Badge: React.FC<BadgeProps> = ({
  tone = 'neutral',
  dot = false,
  forceLight = false,
  className,
  children,
}) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        forceLight ? LIGHT_ONLY_TONE_CLASSES[tone] : TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', DOT_CLASSES[tone])} />}
      {children}
    </span>
  );
};
