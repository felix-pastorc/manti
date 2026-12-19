// Central brand configuration — change RAW_BRAND_NAME to rebrand the entire platform.
// If left empty or as the placeholder '[NOMBRE_DE_LA_MARCA]', it falls back to 'ManteniQR'.
export const RAW_BRAND_NAME: string = 'MANTi';

function resolveBrandName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '[NOMBRE_DE_LA_MARCA]') {
    return 'ManteniQR';
  }
  return trimmed;
}

export const BRAND = {
  name: resolveBrandName(RAW_BRAND_NAME),
  tagline: 'Mantenimiento Preventivo QR & Técnicos Verificados',
  domain: 'manti.pe',
  currency: 'S/',
  defaultCity: 'Cajamarca, Perú',
  supportEmail: 'hola@manti.pe',
  supportPhone: '+51 900 000 000',
  whatsappNumber: '51900000000',
} as const;
