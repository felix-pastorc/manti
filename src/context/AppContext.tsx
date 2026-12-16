import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  createSeedEquipments,
  createSeedRegulatoryCertificates,
  SEED_SAVINGS_CHART,
  SEED_TECHNICIANS,
} from '../data/seed';
import { addDaysISO, toISODate } from '../lib/dates';
import type {
  AppTab,
  Equipment,
  MaintenanceRecord,
  MaintenanceType,
  RegulatoryCertificate,
  RouteState,
  SavingsPoint,
  Specialty,
  Technician,
  TechnicianLevel,
  ToastItem,
} from '../types';

const STORAGE_EQUIPMENTS_KEY = 'manti_equipments_v2';
const STORAGE_THEME_KEY = 'manti_theme_v1';

export type ThemeMode = 'light' | 'dark';

export interface NewEquipmentInput {
  name: string;
  category: Specialty;
  brandModel: string;
  location: string;
  frequencyDays: number;
  segment?: 'MYPE' | 'Hogar';
  powerSpec?: string;
}

export interface BookVisitInput {
  technician: Technician;
  equipmentId?: string;
  newHomeEquipment?: {
    name: string;
    category: Specialty;
    location: string;
  };
  serviceType: 'Preventivo' | 'Correctivo';
  date: string;
  timeSlot: string;
  description: string;
}

export interface InfoModalPayload {
  title: string;
  subtitle: string;
  badge?: string;
  content: string;
  highlights?: string[];
  actionLabel?: string;
  onAction?: () => void;
}

interface NavigateAppOptions {
  specialty?: Specialty;
  level?: TechnicianLevel;
}

interface AppContextValue {
  route: RouteState;
  theme: ThemeMode;
  equipments: Equipment[];
  technicians: Technician[];
  regulatoryCertificates: RegulatoryCertificate[];
  savingsChart: SavingsPoint[];
  toasts: ToastItem[];
  infoModal: InfoModalPayload | null;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  navigateToLanding: (scrollSectionId?: string) => void;
  navigateToApp: (
    tab?: AppTab,
    preselectedEquipmentId?: string,
    options?: NavigateAppOptions
  ) => void;
  navigateToQr: (equipmentId: string) => void;
  addEquipment: (input: NewEquipmentInput) => Equipment;
  bookTechnicianVisit: (input: BookVisitInput) => { orderCode: string; equipmentId: string };
  resetDemoData: () => void;
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  openInfoModal: (payload: InfoModalPayload) => void;
  closeInfoModal: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function parseRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') return { view: 'landing' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  if (path.startsWith('/qr/')) {
    const id = decodeURIComponent(path.slice(4)).trim();
    return { view: 'qr', equipmentId: id || 'EQ-042' };
  }
  if (path === '/app/marketplace') {
    return { view: 'app', tab: 'marketplace' };
  }
  if (path === '/app' || path.startsWith('/app/')) {
    return { view: 'app', tab: 'dashboard' };
  }
  return { view: 'landing' };
}

function loadInitialEquipments(): Equipment[] {
  if (typeof window === 'undefined') return createSeedEquipments();
  try {
    const raw = window.localStorage.getItem(STORAGE_EQUIPMENTS_KEY);
    if (!raw) return createSeedEquipments();
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Equipment[];
    }
  } catch {
    // Fallback to seed on corrupted storage
  }
  return createSeedEquipments();
}

function loadInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'light';
}

function generateNextEquipmentId(equipments: Equipment[]): string {
  const numericIds = equipments
    .map((eq) => {
      const match = eq.id.match(/EQ-(\d+)/i);
      return match ? Number.parseInt(match[1], 10) : 0;
    })
    .filter((num) => !Number.isNaN(num));

  const maxNum = numericIds.length > 0 ? Math.max(...numericIds) : 112;
  const next = maxNum + 1;
  return `EQ-${String(next).padStart(3, '0')}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromLocation());
  const [theme, setThemeState] = useState<ThemeMode>(() => loadInitialTheme());
  const [equipments, setEquipments] = useState<Equipment[]>(() => loadInitialEquipments());
  const [regulatoryCertificates] = useState<RegulatoryCertificate[]>(() =>
    createSeedRegulatoryCertificates()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [infoModal, setInfoModal] = useState<InfoModalPayload | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_EQUIPMENTS_KEY, JSON.stringify(equipments));
    } catch {
      // Ignore
    }
  }, [equipments]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);
  }, []);

  const pushPath = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  }, []);

  const navigateToLanding = useCallback(
    (scrollSectionId?: string) => {
      pushPath('/');
      setRoute({ view: 'landing' });
      if (scrollSectionId) {
        window.setTimeout(() => {
          const el = document.getElementById(scrollSectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pushPath]
  );

  const navigateToApp = useCallback(
    (tab: AppTab = 'dashboard', preselectedEquipmentId?: string, options?: NavigateAppOptions) => {
      const path = tab === 'marketplace' ? '/app/marketplace' : '/app';
      pushPath(path);
      setRoute({
        view: 'app',
        tab,
        preselectedEquipmentId,
        preselectedSpecialty: options?.specialty,
        preselectedLevel: options?.level,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [pushPath]
  );

  const navigateToQr = useCallback(
    (equipmentId: string) => {
      const exists = equipments.some((eq) => eq.id.toLowerCase() === equipmentId.toLowerCase());
      const resolvedId = exists
        ? equipments.find((eq) => eq.id.toLowerCase() === equipmentId.toLowerCase())!.id
        : 'EQ-042';
      if (!exists) {
        showToast({
          title: `Código ${equipmentId} no encontrado`,
          description: 'Mostrando la ficha demo EQ-042.',
          variant: 'info',
        });
      }
      pushPath(`/qr/${encodeURIComponent(resolvedId)}`);
      setRoute({ view: 'qr', equipmentId: resolvedId });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [equipments, pushPath, showToast]
  );

  const addEquipment = useCallback(
    (input: NewEquipmentInput): Equipment => {
      const today = new Date();
      const id = generateNextEquipmentId(equipments);
      const todayISO = toISODate(today);
      const nextDateISO = addDaysISO(today, Math.max(15, input.frequencyDays));

      const newEquipment: Equipment = {
        id,
        name: input.name.trim(),
        category: input.category,
        brandModel: input.brandModel.trim(),
        serialNumber: `SN-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 89999)}`,
        location: input.location.trim(),
        segment: input.segment ?? 'MYPE',
        frequencyDays: input.frequencyDays,
        lastMaintenanceDate: todayISO,
        nextMaintenanceDate: nextDateISO,
        healthScore: 98,
        powerSpec: input.powerSpec?.trim() || '220V / 60Hz · Estándar',
        itseCritical: input.segment !== 'Hogar',
        notes: 'Equipo registrado con código QR activo y plan preventivo automático.',
        history: [
          {
            id: `hist-${Date.now()}`,
            orderCode: `ORD-${Math.floor(2600 + Math.random() * 400)}`,
            date: todayISO,
            type: 'Diagnóstico',
            technicianName: 'Registro Inicial MANTi',
            technicianVerified: true,
            summary:
              'Alta de activo en plataforma, generación de código QR único e inicio de trazabilidad preventiva.',
            costPEN: 0,
            status: 'Completado',
          },
        ],
      };

      setEquipments((prev) => [newEquipment, ...prev]);
      showToast({
        title: `Equipo ${id} registrado`,
        description: `${newEquipment.name} ya cuenta con su etiqueta QR activa.`,
        variant: 'success',
      });
      return newEquipment;
    },
    [equipments, showToast]
  );

  const bookTechnicianVisit = useCallback(
    (input: BookVisitInput): { orderCode: string; equipmentId: string } => {
      const orderCode = `ORD-${Math.floor(3100 + Math.random() * 6800)}`;
      const today = new Date();
      const recordType: MaintenanceType =
        input.serviceType === 'Preventivo' ? 'Programado' : 'Correctivo';

      let targetId = input.equipmentId ?? '';

      if (input.newHomeEquipment) {
        const createdId = generateNextEquipmentId(equipments);
        targetId = createdId;
        const newRecord: MaintenanceRecord = {
          id: `hist-${Date.now()}`,
          orderCode,
          date: input.date,
          type: recordType,
          technicianName: input.technician.name,
          technicianId: input.technician.id,
          technicianVerified: input.technician.verifiedIdentity,
          sctrVerified: input.technician.level === 2,
          sctrPolicy: input.technician.sctrPolicy,
          summary: `${input.serviceType} programado (${input.timeSlot}): ${input.description.trim()}`,
          costPEN: input.technician.baseVisitRatePEN,
          warrantyDays: input.technician.warrantyDays,
          status: 'Programado',
          scheduledTimeSlot: input.timeSlot,
        };

        const homeAsset: Equipment = {
          id: createdId,
          name: input.newHomeEquipment.name.trim(),
          category: input.newHomeEquipment.category,
          brandModel: 'Equipo Doméstico',
          serialNumber: `HOG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
          location: input.newHomeEquipment.location.trim(),
          segment: 'Hogar',
          frequencyDays: 180,
          lastMaintenanceDate: toISODate(today),
          nextMaintenanceDate: addDaysISO(today, 180),
          healthScore: input.serviceType === 'Correctivo' ? 68 : 88,
          powerSpec: '220V Doméstico',
          hasActiveAlert: input.serviceType === 'Correctivo',
          history: [newRecord],
        };

        setEquipments((prev) => [homeAsset, ...prev]);
        showToast({
          title: `Visita ${orderCode} confirmada`,
          description: `${input.technician.name} atenderá ${homeAsset.name} (${createdId}).`,
          variant: 'success',
        });
        return { orderCode, equipmentId: createdId };
      }

      setEquipments((prev) =>
        prev.map((eq) => {
          if (eq.id !== targetId) return eq;
          const newRecord: MaintenanceRecord = {
            id: `hist-${Date.now()}`,
            orderCode,
            date: input.date,
            type: recordType,
            technicianName: input.technician.name,
            technicianId: input.technician.id,
            technicianVerified: input.technician.verifiedIdentity,
            sctrVerified: input.technician.level === 2,
            sctrPolicy: input.technician.sctrPolicy,
            summary: `${input.serviceType} programado (${input.timeSlot}): ${input.description.trim()}`,
            costPEN: input.technician.baseVisitRatePEN,
            warrantyDays: input.technician.warrantyDays,
            status: 'Programado',
            scheduledTimeSlot: input.timeSlot,
          };

          const nextMaintenanceDate =
            input.serviceType === 'Preventivo'
              ? addDaysISO(today, eq.frequencyDays)
              : eq.nextMaintenanceDate;

          return {
            ...eq,
            nextMaintenanceDate,
            hasActiveAlert: input.serviceType === 'Correctivo' ? true : false,
            healthScore:
              input.serviceType === 'Preventivo' ? Math.max(eq.healthScore, 90) : eq.healthScore,
            history: [newRecord, ...eq.history],
          };
        })
      );

      showToast({
        title: `Orden ${orderCode} agendada`,
        description: `Se agregó al historial de ${targetId} con ${input.technician.name}.`,
        variant: 'success',
      });

      return { orderCode, equipmentId: targetId };
    },
    [equipments, showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedEquipments();
    setEquipments(fresh);
    try {
      window.localStorage.setItem(STORAGE_EQUIPMENTS_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    showToast({
      title: 'Datos demo restaurados',
      description: 'Se restablecieron los 8 equipos e historiales iniciales de Cajamarca.',
      variant: 'info',
    });
  }, [showToast]);

  const openInfoModal = useCallback((payload: InfoModalPayload) => {
    setInfoModal(payload);
  }, []);

  const closeInfoModal = useCallback(() => {
    setInfoModal(null);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      route,
      theme,
      equipments,
      technicians: SEED_TECHNICIANS,
      regulatoryCertificates,
      savingsChart: SEED_SAVINGS_CHART,
      toasts,
      infoModal,
      toggleTheme,
      setTheme,
      navigateToLanding,
      navigateToApp,
      navigateToQr,
      addEquipment,
      bookTechnicianVisit,
      resetDemoData,
      showToast,
      dismissToast,
      openInfoModal,
      closeInfoModal,
    }),
    [
      route,
      theme,
      equipments,
      regulatoryCertificates,
      toasts,
      infoModal,
      toggleTheme,
      setTheme,
      navigateToLanding,
      navigateToApp,
      navigateToQr,
      addEquipment,
      bookTechnicianVisit,
      resetDemoData,
      showToast,
      dismissToast,
      openInfoModal,
      closeInfoModal,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp debe utilizarse dentro de AppProvider');
  }
  return ctx;
}
