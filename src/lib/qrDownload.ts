import { BRAND } from '../config/brand';
import type { Equipment } from '../types';

export function buildEquipmentQrUrl(equipmentId: string): string {
  const encodedId = encodeURIComponent(equipmentId);
  if (typeof window === 'undefined') {
    return `https://${BRAND.domain}/qr/${encodedId}`;
  }
  return `${window.location.origin}/qr/${encodedId}`;
}

function serializeSvg(svgElement: SVGSVGElement): string {
  const serializer = new XMLSerializer();
  let source = serializer.serializeToString(svgElement);
  if (!source.match(/^<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)) {
    source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return source;
}

function fitCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const ellipsis = '…';
  let trimmed = text.trim();
  while (trimmed.length > 0 && ctx.measureText(`${trimmed}${ellipsis}`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1).trimEnd();
  }
  return `${trimmed}${ellipsis}`;
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines - 1) {
        const remaining = words.slice(i).join(' ');
        lines.push(fitCanvasText(ctx, remaining, maxWidth));
        return lines;
      }
      current = words[i];
    }
  }

  lines.push(fitCanvasText(ctx, current, maxWidth));
  return lines;
}

export function downloadSvgElement(svgElement: SVGSVGElement | null, filename: string): boolean {
  if (!svgElement) return false;
  const source = `<?xml version="1.0" encoding="UTF-8"?>\n${serializeSvg(svgElement)}`;
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export async function downloadStickerPng(
  svgElement: SVGSVGElement | null,
  equipment: Equipment
): Promise<boolean> {
  if (!svgElement) return false;

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue with fallback fonts if font loading promise fails
    }
  }

  return new Promise((resolve) => {
    const svgString = serializeSvg(svgElement);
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

      const contentMaxWidth = width - 104;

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

      // QR frame (sharp modules without smoothing blur)
      const qrSize = 376;
      const qrX = (width - qrSize) / 2;
      const qrY = 166;
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      ctx.strokeRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);
      ctx.imageSmoothingEnabled = true;

      // Equipment Code
      ctx.fillStyle = '#4F46E5';
      ctx.font = '700 38px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(equipment.id, width / 2, 622);

      // Equipment Name (wrap up to 2 centered lines without overflowing)
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
      const nameLines = wrapCanvasLines(ctx, equipment.name, contentMaxWidth, 2);
      let cursorY = 668;
      for (const line of nameLines) {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += 30;
      }

      // Brand & Category
      ctx.fillStyle = '#475569';
      ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
      const subText = `${equipment.brandModel} · ${equipment.category}`;
      const subY = nameLines.length > 1 ? cursorY + 6 : cursorY + 12;
      ctx.fillText(fitCanvasText(ctx, subText, contentMaxWidth), width / 2, subY);

      // Footer instruction
      ctx.fillStyle = '#64748B';
      ctx.font = '500 14px "JetBrains Mono", monospace';
      const footerText = `Escanea para ver historial y agendar técnico · ${BRAND.domain}`;
      ctx.fillText(fitCanvasText(ctx, footerText, width - 88), width / 2, 788);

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
        window.setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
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
