import React, { useState } from 'react';
import { Check, QrCode } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Equipment, Specialty } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface RegisterEquipmentModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (equipment: Equipment) => void;
}

const CATEGORIES: Specialty[] = [
  'Electricidad',
  'Gasfitería y Electrobombas',
  'Redes y Cámaras CCTV',
  'Soporte PC',
];

const FREQUENCY_PRESETS = [
  { label: 'Cada 30 días', value: 30 },
  { label: 'Cada 60 días', value: 60 },
  { label: 'Cada 90 días', value: 90 },
  { label: 'Cada 180 días', value: 180 },
];

export const RegisterEquipmentModal: React.FC<RegisterEquipmentModalProps> = ({
  open,
  onClose,
  onCreated,
}) => {
  const { addEquipment } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<Specialty>('Gasfitería y Electrobombas');
  const [brandModel, setBrandModel] = useState('');
  const [location, setLocation] = useState('');
  const [frequencyDaysInput, setFrequencyDaysInput] = useState('90');
  const [segment, setSegment] = useState<'MYPE' | 'Hogar'>('MYPE');
  const [error, setError] = useState('');

  const parsedFrequency = Number.parseInt(frequencyDaysInput, 10);

  const resetForm = () => {
    setName('');
    setCategory('Gasfitería y Electrobombas');
    setBrandModel('');
    setLocation('');
    setFrequencyDaysInput('90');
    setSegment('MYPE');
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !brandModel.trim() || !location.trim()) {
      setError('Completa el nombre, marca/modelo y ubicación del equipo.');
      return;
    }

    const freq = Number(frequencyDaysInput);
    if (!frequencyDaysInput.trim() || !Number.isInteger(freq) || freq < 15 || freq > 365) {
      setError('La frecuencia de mantenimiento debe ser un número entero entre 15 y 365 días.');
      return;
    }

    const created = addEquipment({
      name,
      category,
      brandModel,
      location,
      frequencyDays: freq,
      segment,
    });

    resetForm();
    onClose();
    onCreated?.(created);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Registrar Nuevo Equipo"
      description="Genera un código único EQ-XXX y activa su etiqueta QR de mantenimiento preventivo."
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80">
          {(['MYPE', 'Hogar'] as const).map((seg) => (
            <button
              key={seg}
              type="button"
              onClick={() => setSegment(seg)}
              className={`rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                segment === seg
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {seg === 'MYPE' ? 'Activo Comercial (MYPE)' : 'Equipo de Hogar'}
            </button>
          ))}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Nombre del equipo *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder={
              segment === 'MYPE'
                ? 'Ej. Amasadora Industrial 25Kg'
                : 'Ej. Lavadora Inverter 16Kg'
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Categoría técnica *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Specialty)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Marca / Modelo *
            </label>
            <input
              type="text"
              value={brandModel}
              onChange={(e) => {
                setBrandModel(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej. Ventus VAM-25 / LG Turbo"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Ubicación exacta *
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              if (error) setError('');
            }}
            placeholder="Ej. Local Centro · Jr. El Batán 215, Cajamarca"
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Frecuencia de mantenimiento (días)
            </label>
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {Number.isInteger(parsedFrequency) && parsedFrequency >= 15 && parsedFrequency <= 365
                ? `Cada ${parsedFrequency} días`
                : 'Rango: 15–365 días'}
            </span>
          </div>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {FREQUENCY_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => {
                  setFrequencyDaysInput(String(preset.value));
                  if (error) setError('');
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  frequencyDaysInput === String(preset.value)
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="number"
            min={15}
            max={365}
            step={1}
            value={frequencyDaysInput}
            onChange={(e) => {
              setFrequencyDaysInput(e.target.value);
              if (error) setError('');
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {error && (
          <p className="rounded-lg border border-red-500/20 bg-red-50 px-3 py-2 text-xs font-medium text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
          <span className="inline-flex items-center gap-2">
            <QrCode className="h-4 w-4 text-indigo-600 dark:text-indigo-400" strokeWidth={1.75} />
            Se generará automáticamente un sticker QR imprimible.
          </span>
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="indigo">
            <Check className="h-4 w-4" strokeWidth={1.75} />
            Registrar Equipo y Crear QR
          </Button>
        </div>
      </form>
    </Modal>
  );
};
