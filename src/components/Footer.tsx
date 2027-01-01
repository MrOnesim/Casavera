import { ShieldCheck, Truck, RotateCcw, Headphones } from 'lucide-react';
import type { AppView, GeneralSettings, LegalPageKey } from '../types';

interface FooterProps {
  settings: GeneralSettings;
  onNavigate: (view: AppView) => void;
  onOpenLegal: (key: LegalPageKey) => void;
}

const FOCUS =
  'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]';

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Garantía legal de 3 años' },
  { icon: RotateCcw, label: 'Devoluciones en 14 días' },
  { icon: Truck, label: 'Envío gratis desde 120 €' },
  { icon: Headphones, label: 'Atención en España, L–V 9–18 h' },
];

// Real logos of the accepted payment methods (SVG files in /public/images/payments).
const PAYMENT_METHODS = [
  { src: '/images/payments/visa.svg', alt: 'Visa' },
  { src: '/images/payments/mastercard.svg', alt: 'Mastercard' },
  { src: '/images/payments/bank-transfer.svg', alt: 'Transferencia bancaria' },
];

const LEGAL_LINKS: Array<{ key: LegalPageKey; label: string }> = [
  { key: 'aviso-legal', label: 'Aviso legal' },
  { key: 'privacidad', label: 'Política de privacidad' },
  { key: 'cookies', label: 'Política de cookies' },
  { key: 'condiciones', label: 'Condiciones generales' },
  { key: 'envios', label: 'Envíos' },
  { key: 'devoluciones', label: 'Devoluciones' },
  { key: 'garantias', label: 'Garantías' },
];

export function Footer({ settings, onNavigate, onOpenLegal }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#141413] text-white/85">
      {/* Trust strip */}
      <div className="border-b border-white/10">
        <ul className="max-w-[1280px] mx-auto px-5 md:px-10 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-3 text-xs text-white/80">
              <Icon className="w-4 h-4 shrink-0 text-[#D2BA84]" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </div>

      {/* Main columns */}
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="inline-block rounded-sm bg-white p-2">
            <img src="/images/brand/logo-casavera.png" alt="Casavera" width={120} height={120} className="h-16 w-auto" />
          </div>
          <p className="mt-4 text-xs text-white/65 leading-relaxed">
            Electrodomésticos, climatización, cuidado personal y organización para hogares en España.
          </p>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white">Tienda</h2>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li><button type="button" onClick={() => onNavigate('catalog')} className={`hover:text-white ${FOCUS}`}>Catálogo completo</button></li>
            <li><button type="button" onClick={() => onNavigate('offers')} className={`hover:text-white ${FOCUS}`}>Ofertas</button></li>
            <li><button type="button" onClick={() => onNavigate('about')} className={`hover:text-white ${FOCUS}`}>Sobre Casavera</button></li>
            <li><button type="button" onClick={() => onNavigate('tracking')} className={`hover:text-white ${FOCUS}`}>Seguimiento de pedido</button></li>
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white">Ayuda y legal</h2>
          <ul className="mt-4 space-y-2.5 text-xs">
            <li><button type="button" onClick={() => onNavigate('contact')} className={`hover:text-white ${FOCUS}`}>Contacto</button></li>
            {LEGAL_LINKS.map((link) => (
              <li key={link.key}>
                <button type="button" onClick={() => onOpenLegal(link.key)} className={`hover:text-white ${FOCUS}`}>
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white">Contacto</h2>
          <ul className="mt-4 space-y-2.5 text-xs text-white/70">
            <li className="font-mono text-[#D2BA84]">{settings.supportPhone}</li>
            <li>{settings.supportEmail}</li>
            {settings.companyAddress && <li className="leading-relaxed">{settings.companyAddress}</li>}
            {settings.companyCIF && <li>CIF: {settings.companyCIF}</li>}
          </ul>
        </div>
      </div>

      {/* Bottom bar: payment methods + copyright */}
      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex flex-col gap-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-white/55">Métodos de pago</p>
            <ul className="flex flex-wrap items-center gap-2">
              {PAYMENT_METHODS.map((m) => (
                <li key={m.alt}>
                  <img src={m.src} alt={m.alt} width={120} height={40} className="h-8 w-auto" loading="lazy" />
                </li>
              ))}
            </ul>
          </div>
          <div className="text-[11px] text-white/55 md:text-right leading-relaxed">
            <p>© {year} Casavera · {settings.storeName}</p>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={`mt-1 text-white/45 hover:text-white ${FOCUS}`}
            >
              Acceso administración
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
