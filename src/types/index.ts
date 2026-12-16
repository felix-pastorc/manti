export type Specialty =
  | 'Electricidad'
  | 'Gasfitería y Electrobombas'
  | 'Redes y Cámaras CCTV'
  | 'Soporte PC';

export type TechnicianLevel = 1 | 2;

export type EquipmentStatus = 'optimal' | 'upcoming' | 'critical';

export type MaintenanceType = 'Preventivo' | 'Correctivo' | 'Diagnóstico' | 'Programado';

export interface MaintenanceRecord {
  id: string;
  orderCode: string;
  date: string; // YYYY-MM-DD
  type: MaintenanceType;
  technicianName: string;
  technicianId?: string;
  technicianVerified: boolean;
  sctrVerified?: boolean;
  sctrPolicy?: string;
  summary: string;
  costPEN: number;
  warrantyDays?: number;
  status: 'Completado' | 'Programado';
  scheduledTimeSlot?: string;
}

export interface Equipment {
  id: string; // e.g., EQ-042
  name: string;
  category: Specialty;
  brandModel: string;
  serialNumber: string;
  location: string;
  segment: 'MYPE' | 'Hogar';
  frequencyDays: number;
  lastMaintenanceDate: string; // YYYY-MM-DD
  nextMaintenanceDate: string; // YYYY-MM-DD
  healthScore: number; // 0-100
  powerSpec: string;
  warrantyUntil?: string;
  hasActiveAlert?: boolean;
  itseCritical?: boolean;
  notes?: string;
  history: MaintenanceRecord[];
}

export interface Technician {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  specialty: Specialty;
  secondarySpecialty?: Specialty;
  city: string;
  district: string;
  level: TechnicianLevel; // 1 = Hogares (DNI + CUL MTPE), 2 = Empresas (Homologado SCTR + Factura/RHE)
  verifiedIdentity: boolean;
  verificationBadge: string;
  sctrPolicy?: string;
  emitsFacturaRHE: boolean;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  baseVisitRatePEN: number;
  warrantyDays: number;
  availability: string;
  responseTime: string;
  bio: string;
  topReview: {
    author: string;
    business: string;
    comment: string;
  };
}

export interface RegulatoryCertificate {
  id: string;
  title: string;
  periodicity: string;
  authority: string;
  nextDueDate: string;
  detail: string;
  status: EquipmentStatus;
}

export interface SavingsPoint {
  month: string;
  preventivo: number;
  correctivoEvitado: number;
}

export type AppTab = 'dashboard' | 'marketplace';

export type RouteState =
  | { view: 'landing' }
  | {
      view: 'app';
      tab: AppTab;
      preselectedEquipmentId?: string;
      preselectedSpecialty?: Specialty;
      preselectedLevel?: TechnicianLevel;
    }
  | { view: 'qr'; equipmentId: string };

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
