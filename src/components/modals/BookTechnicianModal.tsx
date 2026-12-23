import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, QrCode, ShieldCheck, Wrench } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { addDaysISO, formatPEN, formatShortDateES, toISODate } from '../../lib/dates';
import type { Specialty, Technician } from '../../types';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface BookTechnicianModalProps {
  technician: Technician | null;
  preselectedEquipmentId?: string;
  onClose: () => void;
}

const TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:30 AM - 01:30 PM',
  '03:00 PM - 05:00 PM',
  '05:30 PM - 07:00 PM',
];

const SPECIALTIES: Specialty[] = [
  'Electricidad',
  'Gasfitería y Electrobombas',
  'Redes y Cámaras CCTV',
  'Soporte PC',
];

export const BookTechnicianModal: React.FC<BookTechnicianModalProps> = ({
  technician,
  preselectedEquipmentId,
  onClose,
}) => {
  const { equipments, bookTechnicianVisit, navigateToQr, navigateToApp } = useApp();

  const [isHomeUnregistered, setIsHomeUnregistered] = useState(false);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState<string>('');
  const [homeEquipmentName, setHomeEquipmentName] = useState('');
  const [homeLocation, setHomeLocation] = useState('Cajamarca Centro · Domicilio');
  const [homeCategory, setHomeCategory] = useState<Specialty>('Gasfitería y Electrobombas');

  const [serviceType, setServiceType] = useState<'Preventivo' | 'Correctivo'>('Preventivo');
  const [date, setDate] = useState(() => addDaysISO(new Date(), 1));
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const [confirmation, setConfirmation] = useState<{
    orderCode: string;
    equipmentId: string;
  } | null>(null);

  const technicianId = technician?.id;

  useEffect(() => {
    if (!technician) {
      setConfirmation(null);
      return;
    }
    setConfirmation(null);
    setError('');
    setServiceType('Preventivo');
    setHomeEquipmentName('');
    setHomeLocation('Cajamarca Centro · Domicilio');
    setDate(addDaysISO(new Date(), 1));
    setTimeSlot(TIME_SLOTS[0]);
    setHomeCategory(technician.specialty);
    setDescription('');

    if (preselectedEquipmentId && equipments.some((e) => e.id === preselectedEquipmentId)) {
      setIsHomeUnregistered(false);
      setSelectedEquipmentId(preselectedEquipmentId);
    } else {
      const matching = equipments.find((e) => e.category === technician.specialty);
      setSelectedEquipmentId(matching?.id ?? equipments[0]?.id ?? '');
      setIsHomeUnregistered(false);
    }
    // Only reset modal form state when opening/switching technician or preselected asset
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [technicianId, preselectedEquipmentId]);

  if (!technician) return null;

  const todayISO = toISODate(new Date());

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isHomeUnregistered && !homeEquipmentName.trim()) {
      setError('Indica el nombre del equipo de hogar (ej. Terma a gas, Lavadora).');
      return;
    }
    if (!isHomeUnregistered && !selectedEquipmentId) {
      setError('Selecciona un equipo registrado.');
      return;
    }
    if (!date) {
      setError('Selecciona una fecha válida para la visita.');
      return;
    }
    if (date < todayISO) {
      setError('La fecha de visita no puede ser anterior a hoy.');
      return;
    }
    if (!description.trim()) {
      setError('Describe brevemente el motivo de la visita o revisión preventiva.');
      return;
    }

    const result = bookTechnicianVisit({
      technician,
      equipmentId: isHomeUnregistered ? undefined : selectedEquipmentId,
      newHomeEquipment: isHomeUnregistered
        ? {
            name: homeEquipmentName,
            category: homeCategory,
            location: homeLocation.trim() || 'Cajamarca · Hogar',
          }
        : undefined,
      serviceType,
      date,
      timeSlot,
      description,
    });

    setConfirmation(result);
  };

  return (
    <Modal
      open={Boolean(technician)}
      onClose={onClose}
      title={confirmation ? 'Visita Técnica Confirmada' : `Solicitar Visita · ${technician.name}`}
      description={
        confirmation
          ? 'La orden ya quedó registrada en la trazabilidad QR del equipo.'
          : `${technician.specialty} · Tarifa base de visita ${formatPEN(technician.baseVisitRatePEN)}`
      }
      maxWidth="md"
    >
      {confirmation ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="space-y-5 py-2 text-center"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-8 w-8" strokeWidth={1.75} />
          </div>

          <div>
            <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {confirmation.orderCode}
            </span>
            <h4 className="mt-3 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              Orden agregada al historial de {confirmation.equipmentId}
            </h4>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {technician.name} asistirá el{' '}
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                {formatShortDateES(date)}
              </span>{' '}
              ({timeSlot}).
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-4 text-left text-xs dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400">Equipo vinculado</span>
              <span className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                {confirmation.equipmentId}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400">Tarifa base visita</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-white">
                {formatPEN(technician.baseVisitRatePEN)}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500 dark:text-slate-400">Garantía del servicio</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {technician.warrantyDays} días respaldados
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="indigo"
              fullWidth
              onClick={() => {
                const eqId = confirmation.equipmentId;
                onClose();
                navigateToQr(eqId);
              }}
            >
              <QrCode className="h-4 w-4" strokeWidth={1.75} />
              Ver Ficha QR Actualizada
            </Button>
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                onClose();
                navigateToApp('dashboard');
              }}
            >
              Ir al Dashboard
            </Button>
          </div>
        </motion.div>
      ) : (
        <form onSubmit={handleConfirm} noValidate className="space-y-4">
          {/* Technician mini header */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${technician.avatarBg} text-xs font-bold text-white`}
              >
                {technician.initials}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {technician.name}
                  </p>
                  <ShieldCheck className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {technician.district}, {technician.city} · {technician.warrantyDays}d garantía
                </p>
              </div>
            </div>
            <Badge tone="verified">{formatPEN(technician.baseVisitRatePEN)} visita</Badge>
          </div>

          {/* Toggle Registered vs Home */}
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setIsHomeUnregistered(false)}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                !isHomeUnregistered
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Equipo registrado (QR)
            </button>
            <button
              type="button"
              onClick={() => setIsHomeUnregistered(true)}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                isHomeUnregistered
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Equipo de hogar nuevo
            </button>
          </div>

          {!isHomeUnregistered ? (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Selecciona el equipo *
              </label>
              <select
                value={selectedEquipmentId}
                onChange={(e) => setSelectedEquipmentId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {equipments.map((eq) => (
                  <option key={eq.id} value={eq.id}>
                    [{eq.id}] {eq.name} — {eq.category}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nombre del equipo de hogar *
                </label>
                <input
                  type="text"
                  value={homeEquipmentName}
                  onChange={(e) => setHomeEquipmentName(e.target.value)}
                  placeholder="Ej. Refrigeradora Samsung No Frost 380L"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Especialidad
                </label>
                <select
                  value={homeCategory}
                  onChange={(e) => setHomeCategory(e.target.value as Specialty)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  {SPECIALTIES.map((sp) => (
                    <option key={sp} value={sp}>
                      {sp}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Dirección en Cajamarca
                </label>
                <input
                  type="text"
                  value={homeLocation}
                  onChange={(e) => setHomeLocation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>
            </div>
          )}

          {/* Service Type */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tipo de atención
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(['Preventivo', 'Correctivo'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setServiceType(type)}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    serviceType === type
                      ? type === 'Preventivo'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        : 'border-amber-500 bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Wrench className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {type === 'Preventivo' ? 'Mantenimiento Preventivo' : 'Reportar Falla / Correctivo'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
                Fecha preferida
              </label>
              <input
                type="date"
                min={todayISO}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  if (error) setError('');
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" strokeWidth={1.75} />
                Bloque horario
              </label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Descripción del problema o servicio *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                serviceType === 'Preventivo'
                  ? 'Ej. Limpieza de condensador, calibración térmica y actualización de ficha QR.'
                  : 'Ej. El equipo presenta vibración anormal y no alcanza la temperatura objetivo.'
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/20 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="indigo">
              Confirmar Solicitud ({formatPEN(technician.baseVisitRatePEN)})
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
};
