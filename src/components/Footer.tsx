import { useState } from 'react';
import { ShieldCheck, Truck, RotateCcw, Award, Users, CreditCard, Banknote, MapPin, Headphones, CheckCircle2, FileText, Scale, Lock, Database, Package, Globe, Zap, Star } from 'lucide-react';
import type { AppView, GeneralSettings, LegalPageKey } from '../types';
import { CountUp } from './CountUp';

interface FooterProps {
  settings: GeneralSettings;
  onNavigate: (view: AppView) => void;
  onOpenLegal: (key: LegalPageKey) => void;
}

const TRUST_BADGES = [
  { icon: ShieldCheck, label: 'Garantía 3 años', description: 'Legal en España' },
  { icon: RotateCcw, label: 'Devoluciones 14 días', description: 'Sin preguntas, gratis' },
  { icon: Truck, label: 'Envío gratis desde 120€', description: 'Península y Baleares' },
  { icon: Headphones, label: 'Atención al cliente en España', description: 'Lunes a viernes 9-18h' },
];

const PAYMENT_ICONS = [
  { name: 'Visa', icon: CreditCard, color: '#1A1F71' },
  { name: 'Mastercard', icon: CreditCard, color: '#EB001B' },
  { name: 'Transferencia', icon: Banknote, color: '#006D77' },
];

const SECURITY_BADGES = [
  { icon: CheckCircle2, label: 'Pago 100% seguro', description: 'Transferencia verificada manualmente' },
  { icon: ShieldCheck, label: 'Sin cargos automáticos', description: 'Tú controlas el pago' },
  { icon: MapPin, label: 'Almacén en España', description: 'Envío nacional rápido' },
];

const LEGAL_LINKS: Array<{ key: LegalPageKey; label: string; icon: any }> = [
  { key: 'aviso-legal', label: 'Aviso legal', icon: FileText },
  { key: 'privacidad', label: 'Política de privacidad (RGPD)', icon: Lock },
  { key: 'cookies', label: 'Política de cookies', icon: Database },
  { key: 'condiciones', label: 'Condiciones generales', icon: Scale },
  { key: 'envios', label: 'Información de envíos', icon: Truck },
  { key: 'devoluciones', label: 'Política de devoluciones', icon: RotateCcw },
  { key: 'garantias', label: 'Garantías y derechos', icon: ShieldCheck },
];

export function Footer({ settings, onNavigate, onOpenLegal }: FooterProps) {
  const [satisfiedClients] = useState(2847); // Could be fetched from analytics/DB
  const [productsCount] = useState(32); // Current catalog products
  const [yearsExperience] = useState(8); // Since 2019 founding

  return (
    <footer className="bg-[#141413] text-white/85">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <p className="font-serif-display text-[28px] tracking-[0.14em] text-white">CASAVERA<span className="text-[#A6894E]" aria-hidden="true">.</span></p>
          <p className="mt-3 text-xs text-white/65 leading-relaxed">
            Electrodomésticos, climatización, cuidado personal y organización para hogares en España. Periodo comercial {settings.campaignPeriod || 'Enero – Abril 2027'}.
          </p>
          <p className="mt-4 text-xs font-mono text-[#D2BA84]">{settings.supportPhone}</p>
          <p className="mt-1 text-xs text-white/65">{settings.supportEmail}</p>
          {settings.companyAddress && (
            <p className="mt-3 text-[11px] text-white/55 leading-relaxed">
              Almacén central: {settings.companyAddress}
            </p>
          )}
          {settings.companyCIF && (
            <p className="mt-1 text-[11px] text-white/55 leading-relaxed">
              CIF: {settings.companyCIF}
            </p>
          )}
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white mb-4">Tienda</h3>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><button type="button" onClick={() => onNavigate('catalog')} className="hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Catálogo completo</button></li>
            <li><button type="button" onClick={() => onNavigate('offers')} className="hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Ofertas especiales</button></li>
            <li><button type="button" onClick={() => onNavigate('about')} className="hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Sobre nosotros</button></li>
            <li><button type="button" onClick={() => onNavigate('tracking')} className="hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Seguimiento de pedidos</button></li>
            <li><button type="button" onClick={() => onNavigate('contact')} className="hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Contacto</button></li>
            <li><button type="button" onClick={() => onNavigate('admin')} className="hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Panel administrativo</button></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white mb-4">Información legal</h3>
          <ul className="space-y-2.5 text-xs text-white/70">
            {LEGAL_LINKS.slice(0, 4).map((link) => (
              <li key={link.key}>
                <button type="button" onClick={() => onOpenLegal(link.key)} className="hover:text-white cursor-pointer flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
                  <link.icon className="w-3.5 h-3.5 text-[#E7CF9B]" aria-hidden="true" />
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white mb-4">Atención y garantías</h3>
          <ul className="space-y-2.5 text-xs text-white/70">
            {LEGAL_LINKS.slice(4).map((link) => (
              <li key={link.key}>
                <button type="button" onClick={() => onOpenLegal(link.key)} className="hover:text-white cursor-pointer flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
                  <link.icon className="w-3.5 h-3.5 text-[#E7CF9B]" aria-hidden="true" />
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[11px] text-white/55">
            Todos los precios se expresan en euros (EUR) con IVA incluido. Pago mediante transferencia bancaria verificada.
          </p>
        </div>
      </div>

      {/* Trust Badges Row */}
      <div className="border-t border-white/10 py-8">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {TRUST_BADGES.map((badge, idx) => (
              <div key={idx} className="group">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#E7CF9B] mb-3 group-hover:border-[#A6894E] group-hover:text-[#A6894E] transition-colors">
                  <badge.icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <p className="text-xs font-medium text-white">{badge.label}</p>
                <p className="text-[10px] text-white/50 mt-0.5">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payment Methods Icons */}
      <div className="border-t border-white/10 py-6">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
            <span className="text-white/60 text-[11px] font-semibold">Pago seguro con</span>
            <div className="flex items-center gap-3 flex-wrap justify-center">
              {PAYMENT_ICONS.map((method, idx) => (
                <div key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 rounded-lg border border-white/10" style={{ borderColor: `${method.color}40` }}>
                  <method.icon className="w-4 h-4" style={{ color: method.color }} aria-hidden="true" />
                  <span className="text-[11px] text-white/80 font-medium" style={{ color: method.color }}>{method.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Security & Trust Badges */}
      <div className="border-t border-white/10 py-8">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            {SECURITY_BADGES.map((badge, idx) => (
              <div key={idx} className="group p-4 rounded-xl bg-white/3 hover:bg-white/5 transition-colors">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/5 border border-white/10 text-[#E7CF9B] mb-3 group-hover:border-[#A6894E] group-hover:text-[#A6894E] transition-colors mx-auto">
                  <badge.icon className="w-4.5 h-4.5" aria-hidden="true" />
                </div>
                <p className="text-xs font-medium text-white">{badge.label}</p>
                <p className="text-[10px] text-white/50 mt-0.5">{badge.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Social Proof - Animated CountUp */}
      <div className="border-t border-white/10 py-10">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
            {/* Satisfied Clients */}
            <div className="text-center md:text-left group">
              <div className="inline-flex items-center justify-center md:justify-start w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#E7CF9B] mb-4 group-hover:border-[#A6894E] group-hover:text-[#A6894E] transition-colors">
                <Users className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-3xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={satisfiedClients}
                  duration={2200}
                  delay={100}
                  suffix="+"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/60 leading-relaxed">clientes satisfechos en España</p>
            </div>

            {/* Products in Catalog */}
            <div className="text-center md:text-left group">
              <div className="inline-flex items-center justify-center md:justify-start w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#E7CF9B] mb-4 group-hover:border-[#A6894E] group-hover:text-[#A6894E] transition-colors">
                <Package className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-3xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={productsCount}
                  duration={1800}
                  delay={300}
                  suffix="+"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/60 leading-relaxed">referencias en catálogo</p>
            </div>

            {/* Years of Experience */}
            <div className="text-center md:text-left group">
              <div className="inline-flex items-center justify-center md:justify-start w-12 h-12 rounded-full bg-white/5 border border-white/10 text-[#E7CF9B] mb-4 group-hover:border-[#A6894E] group-hover:text-[#A6894E] transition-colors">
                <Zap className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-3xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={yearsExperience}
                  duration={1500}
                  delay={500}
                  suffix="+"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/60 leading-relaxed">años de experiencia</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-5 flex flex-col sm:flex-row justify-between gap-4 text-[11px] text-white/50">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-3 text-center sm:text-left">
            <span>© 2027 CASAVERA. Todos los derechos reservados.</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#E7CF9B]" aria-hidden="true" />
              Pago por transferencia bancaria verificada · Sin cargos automáticos
            </span>
            <span>España · EUR</span>
          </div>
          <div className="flex items-center gap-3 text-center sm:text-right">
            <span className="text-white/60 text-[10px] font-semibold">Métodos de pago</span>
            <div className="flex items-center gap-2">
              {PAYMENT_ICONS.map((method, idx) => (
                <div key={idx} className="inline-flex items-center gap-1 px-2 py-1 bg-white/5 rounded border border-white/10" style={{ borderColor: `${method.color}40` }}>
                  <method.icon className="w-3.5 h-3.5" style={{ color: method.color }} aria-hidden="true" />
                  <span className="text-[10px] text-white/70" style={{ color: method.color }}>{method.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
