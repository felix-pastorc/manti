import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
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

const VALID_SPECIALTIES: Specialty[] = [
  'Electricidad',
  'Gasfitería y Electrobombas',
  'Redes y Cámaras CCTV',
  'Soporte PC',
];

function isValidMaintenanceRecord(item: unknown): item is MaintenanceRecord {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    r.id.trim().length > 0 &&
    typeof r.orderCode === 'string' &&
    typeof r.date === 'string' &&
    typeof r.type === 'string' &&
    typeof r.technicianName === 'string' &&
    typeof r.technicianVerified === 'boolean' &&
    typeof r.summary === 'string' &&
    typeof r.costPEN === 'number' &&
    Number.isFinite(r.costPEN) &&
    (r.status === 'Completado' || r.status === 'Programado')
  );
}

function isValidEquipment(item: unknown): item is Equipment {
  if (!item || typeof item !== 'object') return false;
  const eq = item as Record<string, unknown>;
  return (
    typeof eq.id === 'string' &&
    eq.id.trim().length > 0 &&
    typeof eq.name === 'string' &&
    eq.name.trim().length > 0 &&
    typeof eq.category === 'string' &&
    VALID_SPECIALTIES.includes(eq.category as Specialty) &&
    typeof eq.brandModel === 'string' &&
    typeof eq.serialNumber === 'string' &&
    typeof eq.location === 'string' &&
    (eq.segment === 'MYPE' || eq.segment === 'Hogar') &&
    typeof eq.frequencyDays === 'number' &&
    Number.isFinite(eq.frequencyDays) &&
    eq.frequencyDays > 0 &&
    typeof eq.lastMaintenanceDate === 'string' &&
    typeof eq.nextMaintenanceDate === 'string' &&
    typeof eq.healthScore === 'number' &&
    Number.isFinite(eq.healthScore) &&
    typeof eq.powerSpec === 'string' &&
    Array.isArray(eq.history)
  );
}

function parseRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') return { view: 'landing' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';

  if (path === '/qr') {
    return { view: 'qr', equipmentId: 'EQ-042' };
  }
  if (path.startsWith('/qr/')) {
    const rawSegment = path.slice(4);
    let decoded = rawSegment;
    try {
      decoded = decodeURIComponent(rawSegment);
    } catch {
      decoded = rawSegment;
    }
    const id = decoded.trim();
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
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(isValidEquipment).map((eq) => ({
        ...eq,
        history: eq.history.filter(isValidMaintenanceRecord),
      }));
      if (valid.length > 0) {
        return valid;
      }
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
    .filter((num) => !Number.isNaN(num) && num > 0);

  const maxNum = numericIds.length > 0 ? Math.max(...numericIds) : 112;
  const next = maxNum + 1;
  return `EQ-${String(next).padStart(3, '0')}`;
}

function generateUniqueOrderCode(equipments: Equipment[]): string {
  const existing = new Set<string>();
  for (const eq of equipments) {
    for (const rec of eq.history) {
      existing.add(rec.orderCode);
    }
  }
  let code = `ORD-${Math.floor(3100 + Math.random() * 6800)}`;
  let attempts = 0;
  while (existing.has(code) && attempts < 20) {
    code = `ORD-${Math.floor(3100 + Math.random() * 6800)}`;
    attempts += 1;
  }
  return code;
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
  const pendingScrollSectionRef = useRef<string | null>(null);
  const isFirstRouteEffectRef = useRef(true);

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
    const previousScrollRestoration =
      'scrollRestoration' in window.history ? window.history.scrollRestoration : undefined;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    const onPopState = () => {
      pendingScrollSectionRef.current = null;
      setInfoModal(null);
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (previousScrollRestoration && 'scrollRestoration' in window.history) {
        window.history.scrollRestoration = previousScrollRestoration;
      }
    };
  }, []);

  useEffect(() => {
    if (isFirstRouteEffectRef.current) {
      isFirstRouteEffectRef.current = false;
      return;
    }

    const sectionId = pendingScrollSectionRef.current;
    if (route.view === 'landing' && sectionId) {
      let cancelled = false;
      let timerId: number | undefined;
      let attempts = 0;

      const tryScrollToSection = () => {
        if (cancelled) return;
        const el = document.getElementById(sectionId);
        if (el) {
          pendingScrollSectionRef.current = null;
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        attempts += 1;
        if (attempts < 10) {
          timerId = window.setTimeout(tryScrollToSection, 60);
        } else {
          pendingScrollSectionRef.current = null;
        }
      };

      timerId = window.setTimeout(tryScrollToSection, 40);
      return () => {
        cancelled = true;
        if (timerId !== undefined) {
          window.clearTimeout(timerId);
        }
      };
    }

    pendingScrollSectionRef.current = null;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const resetTimer = window.setTimeout(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }, 220);

    return () => window.clearTimeout(resetTimer);
  }, [route]);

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
      setInfoModal(null);
      pendingScrollSectionRef.current = scrollSectionId ?? null;
      const isAlreadyLanding = route.view === 'landing';
      pushPath('/');
      if (isAlreadyLanding && scrollSectionId) {
        const el = document.getElementById(scrollSectionId);
        if (el) {
          pendingScrollSectionRef.current = null;
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else if (isAlreadyLanding && !scrollSectionId) {
        window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      }
      setRoute({ view: 'landing' });
    },
    [pushPath, route.view]
  );

  const navigateToApp = useCallback(
    (tab: AppTab = 'dashboard', preselectedEquipmentId?: string, options?: NavigateAppOptions) => {
      setInfoModal(null);
      pendingScrollSectionRef.current = null;
      const path = tab === 'marketplace' ? '/app/marketplace' : '/app';
      pushPath(path);
      setRoute({
        view: 'app',
        tab,
        preselectedEquipmentId,
        preselectedSpecialty: options?.specialty,
        preselectedLevel: options?.level,
      });
    },
    [pushPath]
  );

  const navigateToQr = useCallback(
    (equipmentId: string) => {
      setInfoModal(null);
      pendingScrollSectionRef.current = null;
      const matched = equipments.find((eq) => eq.id.toLowerCase() === equipmentId.toLowerCase());
      const fallbackId =
        equipments.find((eq) => eq.id === 'EQ-042')?.id ?? equipments[0]?.id ?? 'EQ-042';
      const resolvedId = matched ? matched.id : fallbackId;
      if (!matched) {
        showToast({
          title: `Código ${equipmentId} no encontrado`,
          description: `Mostrando la ficha demo ${resolvedId}.`,
          variant: 'info',
        });
      }
      pushPath(`/qr/${encodeURIComponent(resolvedId)}`);
      setRoute({ view: 'qr', equipmentId: resolvedId });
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
            id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            orderCode: generateUniqueOrderCode(equipments),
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
      const orderCode = generateUniqueOrderCode(equipments);
      const today = new Date();
      const recordType: MaintenanceType =
        input.serviceType === 'Preventivo' ? 'Programado' : 'Correctivo';

      let targetId = input.equipmentId ?? '';

      if (input.newHomeEquipment) {
        const createdId = generateNextEquipmentId(equipments);
        targetId = createdId;
        const newRecord: MaintenanceRecord = {
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
            id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
