import { BRAND } from '../config/brand';
import type { Equipment } from '../types';

export function buildEquipmentQrUrl(equipmentId: string): string {
  if (typeof window === 'undefined') {
    return `https://${BRAND.domain}/qr/${equipmentId}`;
  }
  return `${window.location.origin}/qr/${equipmentId}`;
}

export function downloadSvgElement(svgElement: SVGSVGElement | null, filename: string): boolean {
  if (!svgElement) return false;
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svgElement);
  if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
    source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

export function downloadStickerPng(svgElement: SVGSVGElement | null, equipment: Equipment): Promise<boolean> {
  return new Promise((resolve) => {
    if (!svgElement) {
      resolve(false);
      return;
    }

    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgElement);
    if (!svgString.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
      svgString = svgString.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      const width = 680;
      const height = 840;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(svgUrl);
        resolve(false);
        return;
      }

      // White card background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Outer border
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, width - 40, height - 40);

      // Top dark slate header bar
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(20, 20, width - 40, 112);

      // Brand label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(BRAND.name, 52, 84);

      ctx.fillStyle = '#818CF8';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('ACTIVO VERIFICADO QR', width - 52, 82);
      ctx.textAlign = 'left';

      // QR frame
      const qrSize = 380;
      const qrX = (width - qrSize) / 2;
      const qrY = 175;
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      ctx.strokeRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

      // Equipment Code
      ctx.fillStyle = '#4F46E5';
      ctx.font = '700 40px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(equipment.id, width / 2, 636);

      // Equipment Name
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
      const truncatedName = equipment.name.length > 36 ? `${equipment.name.slice(0, 35)}…` : equipment.name;
      ctx.fillText(truncatedName, width / 2, 682);

      // Brand & Location
      ctx.fillStyle = '#475569';
      ctx.font = '500 19px "Plus Jakarta Sans", system-ui, sans-serif';
      const subText = `${equipment.brandModel} · ${equipment.category}`;
      ctx.fillText(subText.slice(0, 48), width / 2, 720);

      // Footer instruction
      ctx.fillStyle = '#64748B';
      ctx.font = '500 16px "JetBrains Mono", monospace';
      ctx.fillText(`Escanea para ver historial y agendar técnico · ${BRAND.domain}`, width / 2, 782);

      URL.revokeObjectURL(svgUrl);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) {
          resolve(false);
          return;
        }
        const pngUrl = URL.createObjectURL(pngBlob);
        const link = document.createElement('a');
        link.href = pngUrl;
        link.download = `Sticker-${equipment.id}-${BRAND.name}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(pngUrl);
        resolve(true);
      }, 'image/png');
    };

    img.onerror = () => {
      URL.revokeObjectURL(svgUrl);
      resolve(false);
    };

    img.src = svgUrl;
  });
}
