import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  CalendarCheck,
  Clock,
  FileCheck2,
  Home,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { formatPEN } from '../../lib/dates';
import type { Specialty, Technician, TechnicianLevel } from '../../types';
import { BookTechnicianModal } from '../modals/BookTechnicianModal';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface MarketplaceViewProps {
  preselectedEquipmentId?: string;
  preselectedSpecialty?: Specialty;
  preselectedLevel?: TechnicianLevel;
}

const SPECIALTY_FILTERS: Array<'Todos' | Specialty> = [
  'Todos',
  'Electricidad',
  'Gasfitería y Electrobombas',
  'Redes y Cámaras CCTV',
  'Soporte PC',
];

type LevelFilter = 'all' | 1 | 2;

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  preselectedEquipmentId,
  preselectedSpecialty,
  preselectedLevel,
}) => {
  const { technicians, equipments, navigateToQr } = useApp();

  const equipmentsRef = useRef(equipments);
  equipmentsRef.current = equipments;

  const initialPreselectedEquipment = equipments.find((e) => e.id === preselectedEquipmentId);

  const [activeEquipmentId, setActiveEquipmentId] = useState<string | undefined>(
    preselectedEquipmentId
  );
  const [selectedSpecialty, setSelectedSpecialty] = useState<'Todos' | Specialty>(
    preselectedSpecialty ?? initialPreselectedEquipment?.category ?? 'Todos'
  );
  const [selectedLevel, setSelectedLevel] = useState<LevelFilter>(
    preselectedLevel ??
      (initialPreselectedEquipment ? (initialPreselectedEquipment.segment === 'MYPE' ? 2 : 1) : 'all')
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingTechnician, setBookingTechnician] = useState<Technician | null>(null);

  useEffect(() => {
    setActiveEquipmentId(preselectedEquipmentId);
    const matched = preselectedEquipmentId
      ? equipmentsRef.current.find((e) => e.id === preselectedEquipmentId)
      : undefined;

    if (preselectedSpecialty) {
      setSelectedSpecialty(preselectedSpecialty);
    } else if (matched) {
      setSelectedSpecialty(matched.category);
    } else if (!preselectedEquipmentId) {
      setSelectedSpecialty('Todos');
    }

    if (preselectedLevel) {
      setSelectedLevel(preselectedLevel);
    } else if (matched) {
      setSelectedLevel(matched.segment === 'MYPE' ? 2 : 1);
    } else if (!preselectedEquipmentId) {
      setSelectedLevel('all');
    }
  }, [preselectedEquipmentId, preselectedSpecialty, preselectedLevel]);

  const filteredTechnicians = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return technicians.filter((tech) => {
      const matchesLevel = selectedLevel === 'all' || tech.level === selectedLevel;
      if (!matchesLevel) return false;

      const matchesSpecialty =
        selectedSpecialty === 'Todos' ||
        tech.specialty === selectedSpecialty ||
        tech.secondarySpecialty === selectedSpecialty;
      if (!matchesSpecialty) return false;

      if (!q) return true;
      return (
        tech.name.toLowerCase().includes(q) ||
        tech.specialty.toLowerCase().includes(q) ||
        (tech.secondarySpecialty?.toLowerCase().includes(q) ?? false) ||
        tech.district.toLowerCase().includes(q) ||
        tech.verificationBadge.toLowerCase().includes(q) ||
        (tech.sctrPolicy?.toLowerCase().includes(q) ?? false) ||
        tech.bio.toLowerCase().includes(q)
      );
    });
  }, [technicians, selectedSpecialty, selectedLevel, searchQuery]);

  const activeEquipment = equipments.find((e) => e.id === activeEquipmentId);

  const levelTabs: Array<{ id: LevelFilter; label: string; sub: string; icon?: React.ElementType }> = [
    { id: 'all', label: 'Todos los niveles', sub: `${technicians.length}` },
    {
      id: 1,
      label: 'Nivel 1 · Hogares (DNI + CUL)',
      sub: `${technicians.filter((t) => t.level === 1).length}`,
      icon: Home,
    },
    {
      id: 2,
      label: 'Nivel 2 · Empresas (Homologado SCTR)',
      sub: `${technicians.filter((t) => t.level === 2).length}`,
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
            Red Local Verificada · {BRAND.defaultCity}
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            Marketplace de Técnicos Verificados
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Elige entre especialistas para hogares (DNI + CUL MTPE) o técnicos homologados para
            empresas (SCTR + Factura/RHE) con 0% comisión en Plan Empresa 4.0.
          </p>
        </div>

        <Badge tone="verified" className="self-start sm:self-auto">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
          DNI + CUL (MTPE) y SCTR Verificado
        </Badge>
      </div>

      {/* Preselected equipment context banner */}
      {activeEquipment && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/25 bg-indigo-50/75 px-4 py-3 dark:border-indigo-500/30 dark:bg-indigo-500/10">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <QrCode className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Agendando servicio para{' '}
                <span className="font-mono text-indigo-700 dark:text-indigo-300">
                  {activeEquipment.id}
                </span>{' '}
                · {activeEquipment.name}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                Filtro aplicado: {selectedSpecialty} ·{' '}
                {selectedLevel === 2
                  ? 'Nivel 2 Empresas (Homologado SCTR)'
                  : selectedLevel === 1
                  ? 'Nivel 1 Hogares (DNI + CUL)'
                  : 'Todos los niveles'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigateToQr(activeEquipment.id)}
            >
              Ver Ficha QR
            </Button>
            <button
              type="button"
              onClick={() => {
                setActiveEquipmentId(undefined);
                setSelectedSpecialty('Todos');
                setSelectedLevel('all');
              }}
              aria-label="Quitar equipo preseleccionado"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-white/80 hover:text-slate-900 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      {/* 2 Verification Levels Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap gap-1.5">
          {levelTabs.map((tab) => {
            const active = selectedLevel === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={String(tab.id)}
                type="button"
                onClick={() => setSelectedLevel(tab.id)}
                className={`relative inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="marketplace-level"
                    transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-slate-100 dark:bg-slate-800"
                  />
                )}
                {Icon && <Icon className="relative z-10 h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />}
                <span className="relative z-10">{tab.label}</span>
                <span className="relative z-10 rounded-md bg-white/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-950/70 dark:text-slate-300">
                  {tab.sub}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar técnico, distrito o SCTR…"
            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 py-2 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>
      </div>

      {/* Specialty Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {SPECIALTY_FILTERS.map((specialty) => {
          const active = selectedSpecialty === specialty;
          return (
            <button
              key={specialty}
              type="button"
              onClick={() => setSelectedSpecialty(specialty)}
              className={`relative rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'border-indigo-500/40 text-white'
                  : 'border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="marketplace-specialty"
                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-[#0F172A] dark:bg-indigo-600"
                />
              )}
              <span className="relative z-10">{specialty}</span>
            </button>
          );
        })}
      </div>

      {/* Technicians Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredTechnicians.map((tech, idx) => (
          <motion.div
            key={tech.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.04 }}
          >
            <Card hoverable className="flex h-full flex-col justify-between">
              <div>
                {/* Top row: Avatar + Level Tag */}
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${tech.avatarBg} text-sm font-bold text-white shadow-xs`}
                    >
                      {tech.initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                        {tech.name}
                      </h3>
                      <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                        {tech.specialty}
                        {tech.secondarySpecialty ? ` · ${tech.secondarySpecialty}` : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap ${
                      tech.level === 2
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                        : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                    }`}
                  >
                    {tech.level === 2 ? 'NIVEL 2 · EMPRESA' : 'NIVEL 1 · HOGAR'}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge tone={tech.level === 2 ? 'indigo' : 'verified'}>
                    {tech.level === 2 ? (
                      <FileCheck2 className="h-3 w-3" strokeWidth={1.75} />
                    ) : (
                      <ShieldCheck className="h-3 w-3" strokeWidth={1.75} />
                    )}
                    {tech.verificationBadge}
                  </Badge>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" strokeWidth={1.75} />
                    <span className="font-mono">{tech.rating.toFixed(1)}</span>
                    <span className="text-slate-400">({tech.completedJobs})</span>
                  </span>
                </div>

                {tech.level === 2 && tech.sctrPolicy && (
                  <p className="mt-2 font-mono text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    ✓ DNI + CUL (MTPE) · Póliza {tech.sctrPolicy}
                  </p>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {tech.bio}
                </p>

                {/* Metrics box */}
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/40">
                  <div>
                    <p className="text-[11px] text-slate-400">Tarifa base visita</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 dark:text-white">
                      {formatPEN(tech.baseVisitRatePEN)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-400">Garantía servicio</p>
                    <p className="mt-0.5 font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                      {tech.warrantyDays} días
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" strokeWidth={1.75} />
                      {tech.district}, {tech.city}
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                      <Clock className="h-3 w-3" strokeWidth={1.75} />
                      {tech.availability}
                    </span>
                  </div>
                </div>

                {/* Top Review */}
                <div className="mt-3 rounded-xl border border-slate-100 px-3 py-2.5 text-[11px] dark:border-slate-800">
                  <p className="italic text-slate-600 dark:text-slate-300">
                    “{tech.topReview.comment}”
                  </p>
                  <p className="mt-1 font-semibold text-slate-500 dark:text-slate-400">
                    — {tech.topReview.author} · {tech.topReview.business}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <Button
                  variant="indigo"
                  fullWidth
                  onClick={() => setBookingTechnician(tech)}
                >
                  <CalendarCheck className="h-4 w-4" strokeWidth={1.75} />
                  Solicitar Visita
                </Button>
              </div>
            </Card>
          </motion.div>
        ))}

        {filteredTechnicians.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-slate-300 p-12 text-center dark:border-slate-700">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              No hay técnicos para esa combinación de nivel y especialidad.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSelectedSpecialty('Todos');
                setSelectedLevel('all');
                setSearchQuery('');
              }}
            >
              Ver todos los especialistas
            </Button>
          </div>
        )}
      </div>

      {/* Booking Modal */}
      <BookTechnicianModal
        technician={bookingTechnician}
        preselectedEquipmentId={activeEquipmentId}
        onClose={() => setBookingTechnician(null)}
      />
    </div>
  );
};
