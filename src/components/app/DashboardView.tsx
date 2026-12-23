import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileDown,
  Plus,
  QrCode,
  ScanLine,
  Search,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  type BarShapeProps,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  YAxis,
} from 'recharts';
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
import type { Equipment, EquipmentStatus } from '../../types';
import { ItseReportModal } from '../modals/ItseReportModal';
import { QrStickerModal } from '../modals/QrStickerModal';
import { RegisterEquipmentModal } from '../modals/RegisterEquipmentModal';
import { Badge, statusToBadgeTone } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

type StatusFilter = 'all' | EquipmentStatus;

function SavingsTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white/95 p-3 text-xs shadow-lg backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/95">
      <p className="font-mono font-bold text-slate-900 dark:text-white">{label} 2026</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-slate-900 dark:text-white">
              {formatPEN(Number(entry.value ?? 0))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

function HealthTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  const raw = item?.payload as { id?: string; name?: string; health?: number } | undefined;
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white/95 p-3 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-900/95">
      <p className="font-mono font-bold text-indigo-600 dark:text-indigo-400">{raw?.id}</p>
      <p className="mt-0.5 max-w-[180px] truncate font-semibold text-slate-900 dark:text-white">
        {raw?.name}
      </p>
      <p className="mt-1 font-mono text-slate-600 dark:text-slate-300">
        Salud operativa: <strong className="text-slate-900 dark:text-white">{raw?.health}%</strong>
      </p>
    </div>
  );
};

function HealthBarShape(props: BarShapeProps) {
  const payload = props.payload as { fill?: string; color?: string } | undefined;
  const barColor = payload?.fill ?? payload?.color ?? '#4F46E5';
  return (
    <Rectangle
      x={props.x}
      y={props.y}
      width={props.width}
      height={props.height}
      radius={[6, 6, 0, 0]}
      fill={barColor}
    />
  );
}

export const DashboardView: React.FC = () => {
  const { equipments, regulatoryCertificates, savingsChart, navigateToQr, navigateToApp } =
    useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [itseModalOpen, setItseModalOpen] = useState(false);
  const [stickerEquipment, setStickerEquipment] = useState<Equipment | null>(null);

  const enriched = useMemo(
    () =>
      equipments.map((eq) => ({
        eq,
        status: deriveEquipmentStatus(eq),
        daysLeft: daysUntilDate(eq.nextMaintenanceDate),
      })),
    [equipments]
  );

  const kpis = useMemo(() => {
    const total = enriched.length;
    const optimal = enriched.filter((item) => item.status === 'optimal').length;
    const dueOrAlert = enriched.filter(
      (item) => item.status === 'upcoming' || item.status === 'critical'
    ).length;
    const totalServices = enriched.reduce((sum, item) => sum + item.eq.history.length, 0);
    const totalSpentPEN = enriched.reduce(
      (sum, item) => sum + item.eq.history.reduce((hSum, rec) => hSum + rec.costPEN, 0),
      0
    );
    const avgHealth =
      total > 0
        ? Math.round(enriched.reduce((sum, item) => sum + item.eq.healthScore, 0) / total)
        : 0;

    return { total, optimal, dueOrAlert, totalServices, totalSpentPEN, avgHealth };
  }, [enriched]);

  const filteredEquipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enriched.filter(({ eq, status }) => {
      const matchesStatus = statusFilter === 'all' || status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        eq.id.toLowerCase().includes(q) ||
        eq.name.toLowerCase().includes(q) ||
        eq.brandModel.toLowerCase().includes(q) ||
        eq.category.toLowerCase().includes(q) ||
        eq.location.toLowerCase().includes(q)
      );
    });
  }, [enriched, searchQuery, statusFilter]);

  const healthChartData = useMemo(
    () =>
      enriched.slice(0, 8).map(({ eq, status }) => {
        const color =
          status === 'optimal'
            ? '#10B981'
            : status === 'upcoming'
            ? '#F59E0B'
            : '#EF4444';
        return {
          id: eq.id,
          name: eq.name,
          health: eq.healthScore,
          color,
          fill: color,
        };
      }),
    [enriched]
  );

  const filterTabs: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: 'all', label: 'Todos', count: enriched.length },
    {
      id: 'optimal',
      label: 'Óptimo',
      count: enriched.filter((x) => x.status === 'optimal').length,
    },
    {
      id: 'upcoming',
      label: 'Preventivo Próximo',
      count: enriched.filter((x) => x.status === 'upcoming').length,
    },
    {
      id: 'critical',
      label: 'Requiere Atención',
      count: enriched.filter((x) => x.status === 'critical').length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
              Gestión de Activos & QR
            </span>
            <Badge tone="neutral">{BRAND.defaultCity}</Badge>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Dashboard MYPE
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Supervisa la salud preventiva, genera stickers QR y agenda especialistas en un clic.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setItseModalOpen(true)}
            className="h-auto min-h-11 py-2.5 text-center"
          >
            <FileDown className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
            Exportar Reporte PDF (ITSE / SUNAFIL)
          </Button>

          <Button
            variant="indigo"
            size="lg"
            onClick={() => setRegisterOpen(true)}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Registrar Equipo
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="sm" className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Total de equipos
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {kpis.total}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Con trazabilidad QR activa
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <QrCode className="h-5 w-5" strokeWidth={1.75} />
          </div>
        </Card>

        <Card padding="sm" className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              En estado óptimo
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-emerald-600 dark:text-emerald-400">
              {kpis.optimal}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Salud promedio {kpis.avgHealth}%
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
          </div>
        </Card>

        <Card padding="sm" className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Próximos a vencer / alerta
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-amber-600 dark:text-amber-400">
              {kpis.dueOrAlert}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ventana ≤ 14 días o revisión
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <AlertTriangle className="h-5 w-5" strokeWidth={1.75} />
          </div>
        </Card>

        <Card padding="sm" className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Mantenimientos realizados
            </p>
            <p className="mt-2 font-mono text-3xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
              {kpis.totalServices}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
              {formatPEN(kpis.totalSpentPEN)} invertidos
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            <ClipboardCheck className="h-5 w-5" strokeWidth={1.75} />
          </div>
        </Card>
      </div>

      {/* Regulatory Compliance Widget (ITSE / Defensa Civil) */}
      <Card padding="sm" className="border-indigo-500/20 bg-white dark:border-slate-800">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <ShieldAlert className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Estado Regulatorio del Local (ITSE / Defensa Civil)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Vencimientos clave para inspección municipal y SUNAFIL en Cajamarca
              </p>
            </div>
          </div>

          <Button variant="ghost" size="sm" onClick={() => setItseModalOpen(true)}>
            <FileDown className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
            Ver expediente PDF
          </Button>
        </div>

        <div className="mt-3.5 grid gap-3 md:grid-cols-3">
          {regulatoryCertificates.map((cert) => {
            const days = daysUntilDate(cert.nextDueDate);
            return (
              <div
                key={cert.id}
                className="flex min-w-0 items-start justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                    {cert.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {cert.detail}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    Vence: {formatShortDateES(cert.nextDueDate)}
                  </p>
                </div>
                <Badge tone={statusToBadgeTone(cert.status)} dot>
                  <span className="font-mono">{formatCountdownLabel(days)}</span>
                </Badge>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Charts Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
                Ahorro Preventivo vs. Correctivo Evitado
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Comparativa mensual acumulada en Soles ({BRAND.currency})
              </p>
            </div>
            <Badge tone="optimal">ROI +287%</Badge>
          </div>

          <div className="mt-4 h-64 w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height={256}
              minWidth={0}
              initialDimension={{ width: 280, height: 256 }}
            >
              <BarChart data={savingsChart} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(148, 163, 184, 0.2)"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748B' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `S/${v}`}
                />
                <Tooltip content={SavingsTooltip} cursor={{ fill: 'rgba(79, 70, 229, 0.05)' }} />
                <Bar
                  dataKey="preventivo"
                  name="Preventivo"
                  fill="#4F46E5"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
                <Bar
                  dataKey="correctivoEvitado"
                  name="Correctivo evitado"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-900 sm:text-base dark:text-white">
                Salud por Activo (%)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Índice operativo según semáforo preventivo
              </p>
            </div>
            <Activity className="h-4 w-4 text-indigo-500" strokeWidth={1.75} />
          </div>

          <div className="mt-4 h-64 w-full min-w-0">
            <ResponsiveContainer
              width="100%"
              height={256}
              minWidth={0}
              initialDimension={{ width: 280, height: 256 }}
            >
              <BarChart data={healthChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(148, 163, 184, 0.2)"
                />
                <XAxis
                  dataKey="id"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                />
                <YAxis
                  domain={[0, 100]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={HealthTooltip} cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }} />
                <Bar dataKey="health" barSize={24} shape={HealthBarShape} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Equipment Inventory Section */}
      <Card padding="none" className="overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between dark:border-slate-800">
          {/* Status Pills */}
          <div className="flex flex-wrap gap-1.5">
            {filterTabs.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-white'
                      : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-filter"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-slate-100 dark:bg-slate-800"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span className="relative z-10 font-mono text-[11px] opacity-70">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar código EQ, marca, sede…"
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <th className="px-5 py-3">Código / Equipo</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Salud</th>
                <th className="px-4 py-3">Próx. Preventivo</th>
                <th className="px-5 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm dark:divide-slate-800/80">
              {filteredEquipments.map(({ eq, status, daysLeft }) => {
                const statusMeta = getStatusMeta(status);
                return (
                  <tr
                    key={eq.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-3">
                        <span className="mt-0.5 rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                          {eq.id}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white">{eq.name}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {eq.brandModel} · {eq.location}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                      {eq.category}
                    </td>

                    <td className="px-4 py-3.5">
                      <Badge tone={statusToBadgeTone(status)} dot>
                        {statusMeta.label}
                      </Badge>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              status === 'optimal'
                                ? 'bg-emerald-500'
                                : status === 'upcoming'
                                ? 'bg-amber-500'
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${eq.healthScore}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {eq.healthScore}%
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {formatShortDateES(eq.nextMaintenanceDate)}
                      </p>
                      <p
                        className={`font-mono text-[11px] ${
                          daysLeft < 0
                            ? 'text-red-600 dark:text-red-400'
                            : daysLeft <= 14
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {formatCountdownLabel(daysLeft)}
                      </p>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setStickerEquipment(eq)}
                        >
                          <QrCode className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
                          Sticker QR
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigateToQr(eq.id)}
                          title="Abrir Ficha QR"
                        >
                          <ScanLine className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Ficha
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => navigateToApp('marketplace', eq.id)}
                          title="Agendar técnico para este equipo"
                        >
                          <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Agendar
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredEquipments.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-slate-500">
                    No se encontraron equipos con ese criterio de búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
          {filteredEquipments.map(({ eq, status, daysLeft }) => {
            const statusMeta = getStatusMeta(status);
            return (
              <div key={eq.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                      {eq.id}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                      {eq.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {eq.brandModel} · {eq.category}
                    </p>
                  </div>
                  <Badge tone={statusToBadgeTone(status)} dot>
                    {statusMeta.shortLabel}
                  </Badge>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
                  <span className="text-slate-500 dark:text-slate-400">
                    Próximo: <strong className="font-mono text-slate-800 dark:text-slate-200">{formatCountdownLabel(daysLeft)}</strong>
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    Salud {eq.healthScore}%
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="px-2 sm:px-3"
                    onClick={() => setStickerEquipment(eq)}
                  >
                    <QrCode className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    Sticker
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="px-2 sm:px-3"
                    onClick={() => navigateToQr(eq.id)}
                  >
                    <ScanLine className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    Ficha QR
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="px-2 sm:px-3"
                    onClick={() => navigateToApp('marketplace', eq.id)}
                  >
                    <Wrench className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                    Agendar
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Modals */}
      <RegisterEquipmentModal
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
        onCreated={(newEq) => setStickerEquipment(newEq)}
      />

      <QrStickerModal
        equipment={stickerEquipment}
        onClose={() => setStickerEquipment(null)}
      />

      <ItseReportModal
        open={itseModalOpen}
        onClose={() => setItseModalOpen(false)}
      />
    </div>
  );
};
