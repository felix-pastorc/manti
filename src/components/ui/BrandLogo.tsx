import React from 'react';
import { BRAND } from '../../config/brand';
import { cn } from '../../lib/cn';

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  showSubtext?: boolean;
  forceLight?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className,
  compact = false,
  showSubtext = false,
  forceLight = false,
}) => {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-8 w-8 shrink-0"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          className={forceLight ? 'fill-[#0F172A]' : 'fill-[#0F172A] dark:fill-indigo-600'}
        />
        <rect x="7" y="7" width="7" height="7" rx="1.75" fill="#FFFFFF" />
        <rect x="18" y="7" width="7" height="7" rx="1.75" fill="#FFFFFF" />
        <rect x="7" y="18" width="7" height="7" rx="1.75" fill="#FFFFFF" />
        <rect
          x="18"
          y="18"
          width="7"
          height="7"
          rx="1.75"
          className={forceLight ? 'fill-indigo-400' : 'fill-indigo-400 dark:fill-emerald-300'}
        />
        <circle
          cx="10.5"
          cy="10.5"
          r="1.5"
          className={forceLight ? 'fill-[#0F172A]' : 'fill-[#0F172A] dark:fill-indigo-950'}
        />
      </svg>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              'text-[17px] font-bold tracking-tight',
              forceLight ? 'text-slate-900' : 'text-slate-900 dark:text-white'
            )}
          >
            {BRAND.name}
          </span>
          {showSubtext && (
            <span
              className={cn(
                'mt-0.5 font-mono text-[10px] font-medium tracking-wider uppercase',
                forceLight ? 'text-slate-500' : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Trazabilidad QR
            </span>
          )}
        </div>
      )}
    </div>
  );
};
