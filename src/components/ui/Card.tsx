import React from 'react';
import { cn } from '../../lib/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  hoverable = false,
  className,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'min-w-0 rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03),0_8px_24px_rgba(15,23,42,0.03)] dark:border-slate-800/80 dark:bg-slate-900/90 dark:shadow-[0_8px_24px_rgba(0,0,0,0.28)]',
        hoverable &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-[0_4px_12px_rgba(15,23,42,0.05),0_14px_30px_rgba(15,23,42,0.05)] dark:hover:border-slate-700',
        PADDING_MAP[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
