import React from 'react';
import { ArrowRight, Moon, QrCode, Sun } from 'lucide-react';
import { BRAND } from '../../config/brand';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';

export const FooterSection: React.FC = () => {
  const { theme, toggleTheme, navigateToApp, navigateToQr, navigateToLanding, openInfoModal } =
    useApp();

  return (
    <footer className="bg-white dark:bg-slate-950">
      {/* Final High-Contrast CTA */}
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#0F172A] px-6 py-12 text-center shadow-xl sm:px-12 sm:py-16 dark:border dark:border-slate-800 dark:bg-slate-900">
          <div className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3 py-1 font-mono text-xs font-semibold text-indigo-300">
              Listo para usar hoy en {BRAND.defaultCity}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Deja de apagar incendios técnicos. Anticipa cada falla con un QR.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Explora la plataforma interactiva completa: registra un equipo real, descarga su sticker
              QR y agenda un técnico verificado al instante.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button
                variant="indigo"
                size="lg"
                className="group px-6"
                onClick={() => navigateToApp('dashboard')}
              >
                Probar Plataforma Demo
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.75}
                />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-slate-700 bg-slate-800/80 text-white hover:border-slate-600 hover:bg-slate-800 hover:text-white"
                onClick={() => navigateToQr('EQ-042')}
              >
                <QrCode className="h-4 w-4 text-indigo-400" strokeWidth={1.75} />
                Escanear Demo EQ-042
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Columns */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <BrandLogo showSubtext />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Plataforma peruana de mantenimiento preventivo con trazabilidad QR y red de técnicos
              verificados para MYPES y hogares.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'light') toggleTheme();
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
                Claro
              </button>
              <button
                type="button"
                onClick={() => {
                  if (theme !== 'dark') toggleTheme();
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
                Oscuro
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                Plataforma
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToApp('dashboard')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Dashboard MYPE
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToQr('EQ-042')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Vista Escaneo QR
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToApp('marketplace')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Red de Técnicos
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                Producto
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToLanding('funcionalidades')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Funcionalidades
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToLanding('soluciones')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    MYPES & Hogares
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToLanding('precios')}
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Precios en Soles
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold tracking-wider text-slate-900 uppercase dark:text-white">
                Confianza & Perú
              </h4>
              <ul className="mt-3 space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      openInfoModal({
                        title: 'Protocolo de Verificación de Técnicos',
                        subtitle: 'Estándar de seguridad para MYPES y domicilios',
                        badge: 'Verificación en 4 capas',
                        content:
                          'Todos los especialistas visibles en el Marketplace pasan por validación biométrica de DNI en RENIEC, revisión de antecedentes policiales/penales y comprobación de certificaciones técnicas.',
                        highlights: [
                          'Validación de identidad RENIEC y domicilio',
                          'Certificación técnica SENATI, Tecsup o colegiatura',
                          'Respaldo de garantía de servicio de 60 a 120 días',
                        ],
                        actionLabel: 'Ver Técnicos Verificados',
                        onAction: () => navigateToApp('marketplace'),
                      })
                    }
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Verificación RENIEC
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() =>
                      openInfoModal({
                        title: `Soporte & Contacto · ${BRAND.name}`,
                        subtitle: `Operación regional en ${BRAND.defaultCity}`,
                        content: `Escríbenos a ${BRAND.supportEmail} o contáctanos al ${BRAND.supportPhone} para solicitar etiquetas QR impresas en vinil industrial o afiliar tu negocio.`,
                        highlights: [
                          `Correo oficial: ${BRAND.supportEmail}`,
                          `Central técnica: ${BRAND.supportPhone}`,
                          'Cobertura inicial: Cajamarca Centro y Baños del Inca',
                        ],
                      })
                    }
                    className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Contacto ({BRAND.defaultCity})
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-400 sm:flex-row dark:border-slate-800">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Todos los derechos reservados · Perú ({BRAND.currency}).
          </p>
          <p className="font-mono text-[11px]">{BRAND.domain}</p>
        </div>
      </div>
    </footer>
  );
};
