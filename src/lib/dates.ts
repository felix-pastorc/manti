import { BRAND } from '../config/brand';
import type { Equipment, EquipmentStatus } from '../types';

export function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(baseDate: Date, days: number): string {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  copy.setDate(copy.getDate() + days);
  return toISODate(copy);
}

export function daysUntilDate(targetISO: string): number {
  if (typeof targetISO !== 'string' || !targetISO) return 0;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = targetISO.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function deriveEquipmentStatus(equipment: Pick<Equipment, 'nextMaintenanceDate' | 'hasActiveAlert' | 'healthScore'>): EquipmentStatus {
  const days = daysUntilDate(equipment.nextMaintenanceDate);
  if (equipment.hasActiveAlert || days < 0 || equipment.healthScore < 60) {
    return 'critical';
  }
  if (days <= 14 || equipment.healthScore < 82) {
    return 'upcoming';
  }
  return 'optimal';
}

export function getStatusMeta(status: EquipmentStatus): {
  label: string;
  shortLabel: string;
  description: string;
} {
  switch (status) {
    case 'optimal':
      return {
        label: 'Óptimo',
        shortLabel: 'Óptimo',
        description: 'Operación estable y preventivo al día',
      };
    case 'upcoming':
      return {
        label: 'Preventivo Próximo',
        shortLabel: 'Próximo',
        description: 'Ventana recomendada de inspección técnica',
      };
    case 'critical':
      return {
        label: 'Requiere Atención',
        shortLabel: 'Atención',
        description: 'Preventivo vencido o alerta técnica activa',
      };
  }
}

export function formatShortDateES(isoDate: string): string {
  if (typeof isoDate !== 'string' || !isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${String(d).padStart(2, '0')} ${months[m - 1] ?? ''} ${y}`;
}

export function formatCountdownLabel(days: number): string {
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'En 1 día';
  if (days > 1) return `En ${days} días`;
  const abs = Math.abs(days);
  return abs === 1 ? 'Vencido hace 1 día' : `Vencido hace ${abs} días`;
}

export function formatPEN(amount: number): string {
  return `${BRAND.currency} ${amount.toLocaleString('es-PE', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
