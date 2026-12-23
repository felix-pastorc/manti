import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileCode2, Printer, ScanLine } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { buildEquipmentQrUrl, downloadStickerPng, downloadSvgElement } from '../../lib/qrDownload';
import type { Equipment } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface QrStickerModalProps {
  equipment: Equipment | null;
  onClose: () => void;
}

interface QrStickerCardProps {
  equipment: Equipment;
  qrUrl: string;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  forPrint?: boolean;
}

const QrStickerCard: React.FC<QrStickerCardProps> = ({
  equipment,
  qrUrl,
  svgRef,
  forPrint = false,
}) => {
  return (
    <div
      className={
        forPrint
          ? 'w-[340px] overflow-hidden rounded-2xl border-2 border-slate-300 bg-white text-slate-900'
          : 'overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm dark:border-slate-700'
      }
    >
      <div className="flex items-center justify-between bg-[#0F172A] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <BrandLogo compact forceLight />
          <span className="text-sm font-bold tracking-tight">{BRAND.name}</span>
        </div>
        <span className="font-mono text-[10px] font-semibold tracking-wider text-indigo-300 uppercase">
          Control QR
        </span>
      </div>

      <div className="flex flex-col items-center px-6 py-6 text-center">
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <QRCodeSVG
            ref={svgRef}
            value={qrUrl}
            size={176}
            level="M"
            marginSize={2}
            bgColor="#FFFFFF"
            fgColor="#0F172A"
            title={`Código QR de ${equipment.id} - ${equipment.name}`}
          />
        </div>

        <div className="mt-4 inline-flex items-center rounded-lg bg-indigo-50 px-3 py-1 font-mono text-base font-bold tracking-tight text-indigo-700">
          {equipment.id}
        </div>
        <h4 className="mt-2 text-sm font-bold text-slate-900">{equipment.name}</h4>
        <p className="mt-0.5 text-xs text-slate-500">
          {equipment.brandModel} · {equipment.category}
        </p>
        <p className="mt-3 border-t border-slate-100 pt-2.5 font-mono text-[10px] text-slate-500">
          Escanea para ver historial y agendar técnico
        </p>
      </div>
    </div>
  );
};

export const QrStickerModal: React.FC<QrStickerModalProps> = ({ equipment, onClose }) => {
  const { navigateToQr, showToast } = useApp();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const isOpen = Boolean(equipment);

  useEffect(() => {
    if (!isOpen) return;
    document.body.dataset.printMode = 'sticker';
    return () => {
      if (document.body.dataset.printMode === 'sticker') {
        delete document.body.dataset.printMode;
      }
    };
  }, [isOpen]);

  if (!equipment) {
    return null;
  }

  const qrUrl = buildEquipmentQrUrl(equipment.id);

  const handleSimulateScan = () => {
    const id = equipment.id;
    onClose();
    navigateToQr(id);
  };

  const handleDownloadSvg = () => {
    const ok = downloadSvgElement(svgRef.current, `QR-${equipment.id}-${BRAND.name}.svg`);
    if (ok) {
      showToast({
        title: `SVG descargado (${equipment.id})`,
        description: 'Vector nítido listo para imprenta o rotulado.',
        variant: 'success',
      });
    } else {
      showToast({
        title: 'No se pudo generar el SVG',
        description: 'Intenta nuevamente en unos segundos.',
        variant: 'error',
      });
    }
  };

  const handleDownloadPng = async () => {
    setDownloadingPng(true);
    const ok = await downloadStickerPng(svgRef.current, equipment);
    setDownloadingPng(false);
    if (ok) {
      showToast({
        title: 'Etiqueta PNG descargada',
        description: `Sticker completo de ${equipment.id} guardado en tu dispositivo.`,
        variant: 'success',
      });
    } else {
      showToast({
        title: 'No se pudo generar la etiqueta PNG',
        description: 'Intenta descargar el vector SVG o imprimir directamente.',
        variant: 'error',
      });
    }
  };

  const handlePrint = () => {
    document.body.dataset.printMode = 'sticker';
    window.print();
  };

  return (
    <>
      <Modal
        open={isOpen}
        onClose={onClose}
        title="Etiqueta QR del Activo"
        description="Imprime o descarga este sticker térmico/adhesivo y pégalo en un lugar visible del equipo."
        maxWidth="sm"
      >
        <div className="space-y-5">
          {/* Printable sticker preview */}
          <QrStickerCard equipment={equipment} qrUrl={qrUrl} svgRef={svgRef} />

          {/* Primary interactive action */}
          <Button variant="indigo" fullWidth size="lg" onClick={handleSimulateScan}>
            <ScanLine className="h-4 w-4" strokeWidth={1.75} />
            Simular escaneo QR ahora
          </Button>

          {/* Export options */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPng}
              disabled={downloadingPng}
            >
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              {downloadingPng ? 'Generando…' : 'PNG'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleDownloadSvg}>
              <FileCode2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              SVG
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
              Imprimir
            </Button>
          </div>
        </div>
      </Modal>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div id="qr-print-portal" className="print-portal-only" aria-hidden="true">
            <QrStickerCard equipment={equipment} qrUrl={qrUrl} forPrint />
          </div>,
          document.body
        )}
    </>
  );
};
