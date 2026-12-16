import React from 'react';
import { FileCheck2, Printer, ShieldCheck } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import {
  daysUntilDate,
  deriveEquipmentStatus,
  formatCountdownLabel,
  formatShortDateES,
  getStatusMeta,
  toISODate,
} from '../../lib/dates';
import { Badge, statusToBadgeTone } from '../ui/Badge';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface ItseReportModalProps {
  open: boolean;
  onClose: () => void;
}

export const ItseReportModal: React.FC<ItseReportModalProps> = ({ open, onClose }) => {
  const { equipments, technicians, regulatoryCertificates, showToast } = useApp();

  const level2Techs = technicians.filter((t) => t.level === 2);
  const generatedToday = formatShortDateES(toISODate(new Date()));

  const handlePrintPdf = () => {
    document.body.dataset.printMode = 'itse-report';
    const cleanup = () => {
      delete document.body.dataset.printMode;
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    showToast({
      title: 'Generando Reporte PDF (ITSE / SUNAFIL)',
      description: 'Selecciona "Guardar como PDF" en la ventana de impresión.',
      variant: 'info',
    });
    window.print();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Reporte de Cumplimiento ITSE / SUNAFIL"
      description="Documento consolidado con certificados regulatorios, trazabilidad QR y constancias SCTR vigentes."
      maxWidth="lg"
    >
      <div className="space-y-5">
        <div
          id="itse-printable-report"
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          {/* Official Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <BrandLogo showSubtext />
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Expediente Digital de Mantenimiento Preventivo · {BRAND.defaultCity}
              </p>
            </div>
            <div className="text-right font-mono text-xs">
              <p className="font-bold text-indigo-600 dark:text-indigo-400">
                ACTA ITSE / SUNAFIL
              </p>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">Emitido: {generatedToday}</p>
            </div>
          </div>

          {/* 1. Regulatory Certificates */}
          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
              <FileCheck2 className="h-3.5 w-3.5 text-indigo-500" strokeWidth={1.75} />
              1. Estado Regulatorio del Local (Defensa Civil / INDECI)
            </h4>
            <div className="mt-2.5 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Certificado / Protocolo</th>
                    <th className="px-3 py-2">Entidad / Norma</th>
                    <th className="px-3 py-2">Vencimiento</th>
                    <th className="px-3 py-2">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {regulatoryCertificates.map((cert) => {
                    const days = daysUntilDate(cert.nextDueDate);
                    return (
                      <tr key={cert.id}>
                        <td className="px-3 py-2 font-semibold">{cert.title}</td>
                        <td className="px-3 py-2 text-slate-500 dark:text-slate-400">
                          {cert.authority}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {formatShortDateES(cert.nextDueDate)} ({formatCountdownLabel(days)})
                        </td>
                        <td className="px-3 py-2">
                          <Badge tone={statusToBadgeTone(cert.status)} dot>
                            {getStatusMeta(cert.status).shortLabel}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 2. Equipment Traceability */}
          <div>
            <h4 className="text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
              2. Activos Críticos con Trazabilidad QR ({equipments.length})
            </h4>
            <div className="mt-2.5 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2">Código</th>
                    <th className="px-3 py-2">Equipo y Sede</th>
                    <th className="px-3 py-2">Último Mant.</th>
                    <th className="px-3 py-2">Próx. Preventivo</th>
                    <th className="px-3 py-2">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {equipments.map((eq) => {
                    const status = deriveEquipmentStatus(eq);
                    return (
                      <tr key={eq.id}>
                        <td className="px-3 py-2 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {eq.id}
                        </td>
                        <td className="px-3 py-2">
                          <p className="font-semibold">{eq.name}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {eq.location}
                          </p>
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {formatShortDateES(eq.lastMaintenanceDate)}
                        </td>
                        <td className="px-3 py-2 font-mono">
                          {formatShortDateES(eq.nextMaintenanceDate)}
                        </td>
                        <td className="px-3 py-2">
                          <Badge tone={statusToBadgeTone(status)} dot>
                            {getStatusMeta(status).shortLabel}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 3. SCTR & Technician Homologation */}
          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-700 uppercase dark:text-slate-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" strokeWidth={1.75} />
              3. Constancias SCTR y Técnicos Homologados (Nivel 2 Empresas)
            </h4>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {level2Techs.map((tech) => (
                <div
                  key={tech.id}
                  className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="font-bold">{tech.name}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {tech.specialty} · DNI + CUL (MTPE) + Factura/RHE
                  </p>
                  <p className="mt-1 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Póliza SCTR vigente: {tech.sctrPolicy}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button variant="indigo" onClick={handlePrintPdf}>
            <Printer className="h-4 w-4" strokeWidth={1.75} />
            Imprimir / Guardar PDF (ITSE / SUNAFIL)
          </Button>
        </div>
      </div>
    </Modal>
  );
};
