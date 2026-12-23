import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Moon,
  QrCode,
  RotateCcw,
  Sun,
  Wrench,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { cn } from '../../lib/cn';
import { BrandLogo } from '../ui/BrandLogo';

interface AppShellProps {
  activeTab: 'dashboard' | 'marketplace';
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ activeTab, children }) => {
  const {
    theme,
    toggleTheme,
    navigateToApp,
    navigateToQr,
    navigateToLanding,
    resetDemoData,
    equipments,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);

  const attentionCount = equipments.filter((eq) => eq.hasActiveAlert).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={cn(
            'sticky top-0 hidden h-screen shrink-0 flex-col justify-between border-r border-slate-200/80 bg-white transition-all duration-200 lg:flex dark:border-slate-800/80 dark:bg-slate-950',
            collapsed ? 'w-[76px]' : 'w-64'
          )}
        >
          <div>
            {/* Sidebar Header */}
            <div className="flex h-16 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800/80">
              <button
                type="button"
                onClick={() => navigateToLanding()}
                className="focus:outline-none cursor-pointer"
                title="Volver a la Landing"
              >
                <BrandLogo compact={collapsed} showSubtext={!collapsed} />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed((prev) => !prev)}
                aria-label={collapsed ? 'Expandir barra lateral' : 'Colapsar barra lateral'}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/80 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white cursor-pointer"
              >
                {collapsed ? (
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </div>

            {/* Sidebar Links */}
            <div className="space-y-1.5 p-3">
              {!collapsed && (
                <p className="px-2.5 pb-1 font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  Espacio Demo SaaS
                </p>
              )}

              <button
                type="button"
                onClick={() => navigateToApp('dashboard')}
                title="Dashboard MYPE"
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer',
                  activeTab === 'dashboard'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white',
                  collapsed && 'justify-center px-0'
                )}
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {!collapsed && <span className="truncate">Dashboard MYPE</span>}
              </button>

              <button
                type="button"
                onClick={() => navigateToApp('marketplace')}
                title="Marketplace de Técnicos"
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer',
                  activeTab === 'marketplace'
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white',
                  collapsed && 'justify-center px-0'
                )}
              >
                <Wrench className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                {!collapsed && <span className="truncate">Técnicos Verificados</span>}
              </button>

              <button
                type="button"
                onClick={() => navigateToQr('EQ-042')}
                title="Simular Escaneo QR (EQ-042)"
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white cursor-pointer',
                  collapsed && 'justify-center px-0'
                )}
              >
                <QrCode className="h-4 w-4 shrink-0 text-indigo-500" strokeWidth={1.75} />
                {!collapsed && (
                  <span className="flex flex-1 items-center justify-between truncate">
                    <span>Ficha QR</span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      EQ-042
                    </span>
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Sidebar Bottom Controls */}
          <div className="space-y-2 border-t border-slate-100 p-3 dark:border-slate-800/80">
            {!collapsed && attentionCount > 0 && (
              <div className="rounded-xl border border-amber-500/20 bg-amber-50/70 px-3 py-2.5 text-xs dark:border-amber-500/25 dark:bg-amber-500/10">
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  {attentionCount === 1
                    ? '1 equipo con alerta activa'
                    : `${attentionCount} equipos con alerta activa`}
                </p>
                <p className="mt-0.5 text-[11px] text-amber-700/80 dark:text-amber-300/80">
                  {BRAND.defaultCity} · Seed local
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={resetDemoData}
              title="Restaurar datos demo iniciales"
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white cursor-pointer',
                collapsed && 'justify-center px-0'
              )}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span>Restaurar datos demo</span>}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title="Cambiar tema Claro / Oscuro"
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-white cursor-pointer',
                collapsed && 'justify-center px-0'
              )}
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              ) : (
                <Sun className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              )}
              {!collapsed && <span>{theme === 'light' ? 'Modo Oscuro' : 'Modo Claro'}</span>}
            </button>

            <button
              type="button"
              onClick={() => navigateToLanding()}
              title="Volver a la web comercial"
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl border border-slate-200/80 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 cursor-pointer',
                collapsed && 'justify-center px-0'
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span>Volver a Landing</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col pb-20 lg:pb-8">
          {/* Mobile Top Bar */}
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-950/85">
            <button
              type="button"
              onClick={() => navigateToLanding()}
              className="focus:outline-none"
            >
              <BrandLogo />
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={resetDemoData}
                aria-label="Restaurar datos demo"
                title="Restaurar datos demo"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Cambiar tema"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                {theme === 'light' ? (
                  <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200/90 bg-white/95 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-950/95"
      >
        <button
          type="button"
          onClick={() => navigateToApp('dashboard')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold',
            activeTab === 'dashboard'
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400'
          )}
        >
          <LayoutDashboard className="h-4 w-4" strokeWidth={1.75} />
          <span>Equipos</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToQr('EQ-042')}
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400"
        >
          <QrCode className="h-4 w-4" strokeWidth={1.75} />
          <span>Ficha QR</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToApp('marketplace')}
          className={cn(
            'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold',
            activeTab === 'marketplace'
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400'
          )}
        >
          <Wrench className="h-4 w-4" strokeWidth={1.75} />
          <span>Técnicos</span>
        </button>

        <button
          type="button"
          onClick={() => navigateToLanding()}
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>Inicio</span>
        </button>
      </nav>
    </div>
  );
};
