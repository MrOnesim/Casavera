import { ShieldCheck } from 'lucide-react';
import type { AppView, GeneralSettings, LegalPageKey } from '../types';

interface FooterProps {
  settings: GeneralSettings;
  onNavigate: (view: AppView) => void;
  onOpenLegal: (key: LegalPageKey) => void;
}

export function Footer({ settings, onNavigate, onOpenLegal }: FooterProps) {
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
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white mb-4"><span className="mr-2 text-[#A6894E]">01</span>Tienda</h3>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><button type="button" onClick={() => onNavigate('catalog')} className="hover:text-white cursor-pointer">Catálogo completo</button></li>
            <li><button type="button" onClick={() => onNavigate('offers')} className="hover:text-white cursor-pointer">Ofertas especiales</button></li>
            <li><button type="button" onClick={() => onNavigate('tracking')} className="hover:text-white cursor-pointer">Seguimiento de pedidos</button></li>
            <li><button type="button" onClick={() => onNavigate('contact')} className="hover:text-white cursor-pointer">Contacto</button></li>
            <li><button type="button" onClick={() => onNavigate('admin')} className="hover:text-white cursor-pointer">Panel administrativo</button></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white mb-4"><span className="mr-2 text-[#A6894E]">02</span>Información legal</h3>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><button type="button" onClick={() => onOpenLegal('aviso-legal')} className="hover:text-white cursor-pointer">Aviso legal</button></li>
            <li><button type="button" onClick={() => onOpenLegal('privacidad')} className="hover:text-white cursor-pointer">Política de privacidad (RGPD)</button></li>
            <li><button type="button" onClick={() => onOpenLegal('cookies')} className="hover:text-white cursor-pointer">Política de cookies</button></li>
            <li><button type="button" onClick={() => onOpenLegal('condiciones')} className="hover:text-white cursor-pointer">Condiciones generales</button></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-white mb-4"><span className="mr-2 text-[#A6894E]">03</span>Atención y garantías</h3>
          <ul className="space-y-2.5 text-xs text-white/70">
            <li><button type="button" onClick={() => onOpenLegal('envios')} className="hover:text-white cursor-pointer">Información de envíos</button></li>
            <li><button type="button" onClick={() => onOpenLegal('devoluciones')} className="hover:text-white cursor-pointer">Política de devoluciones</button></li>
            <li><button type="button" onClick={() => onOpenLegal('garantias')} className="hover:text-white cursor-pointer">Garantías y derechos</button></li>
          </ul>
          <p className="mt-5 text-[11px] text-white/55">
            Todos los precios se expresan en euros (EUR) con IVA incluido. Pago mediante transferencia bancaria verificada.
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-5 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-white/50">
          <span>© 2027 CASAVERA. Todos los derechos reservados.</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E7CF9B]" aria-hidden="true" />
            Pago por transferencia bancaria verificada · Sin cargos automáticos
          </span>
          <span>España · EUR</span>
        </div>
      </div>
    </footer>
  );
}
