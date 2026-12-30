import { Mail, MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import type { GeneralSettings, LegalPageKey } from '../types';

const LEGAL_CONTENT: Record<LegalPageKey, { title: string; sections: Array<{ heading: string; body: string }> }> = {
  'aviso-legal': {
    title: 'Aviso legal',
    sections: [
      {
        heading: 'Identidad del titular',
        body: 'CASAVERA opera como tienda online especializada en electrodomésticos, climatización, cuidado personal y almacenamiento para el mercado español. Teléfono de contacto: +34 742 08 48 22.',
      },
      {
        heading: 'Condiciones de uso',
        body: 'El acceso y navegación por esta plataforma implica la aceptación de las condiciones aquí publicadas. Los precios indicados incluyen el IVA aplicable en España y se muestran en euros (EUR).',
      },
    ],
  },
  privacidad: {
    title: 'Política de privacidad (RGPD)',
    sections: [
      {
        heading: 'Responsable y finalidad del tratamiento',
        body: 'Los datos personales facilitados durante el pedido, seguimiento o suscripción al boletín se tratan únicamente para gestionar las compras, la verificación manual de transferencias bancarias, el envío y el cumplimiento legal conforme al Reglamento (UE) 2016/679 (RGPD) y la LOPDGDD.',
      },
      {
        heading: 'Conservación y acceso a justificantes',
        body: 'Los justificantes de pago enviados se almacenan en un entorno privado accesible únicamente por el equipo administrativo autorizado para confirmar el abono bancario.',
      },
      {
        heading: 'Derechos de los usuarios',
        body: 'Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición y portabilidad escribiendo al correo de atención al cliente.',
      },
    ],
  },
  cookies: {
    title: 'Política de cookies',
    sections: [
      {
        heading: 'Cookies y almacenamiento local',
        body: 'CASAVERA emplea almacenamiento técnico estrictamente necesario para conservar los artículos del carrito de compra y mantener la sesión segura del panel administrativo. No utilizamos rastreadores publicitarios de terceros sin consentimiento previo.',
      },
    ],
  },
  condiciones: {
    title: 'Condiciones generales de contratación',
    sections: [
      {
        heading: 'Formalización del pedido y pago',
        body: 'Todos los pedidos se abonan mediante transferencia bancaria manual utilizando el código único de pedido como concepto. El envío de un justificante no constituye confirmación automática de pago; la preparación se inicia una vez verificado el abono real en cuenta.',
      },
      {
        heading: 'Precios e impuestos',
        body: 'Todos los precios están expresados en euros (EUR) con el 21% de IVA incluido. Los gastos de envío se muestran antes de confirmar el pedido.',
      },
    ],
  },
  devoluciones: {
    title: 'Política de devoluciones y desistimiento',
    sections: [
      {
        heading: 'Derecho de desistimiento (14 días naturales)',
        body: 'Conforme a la normativa española de consumidores y usuarios, dispones de 14 días naturales desde la recepción del pedido para solicitar una devolución con el producto en perfecto estado y su embalaje original.',
      },
      {
        heading: 'Reembolsos',
        body: 'Los reembolsos aprobados se gestionan mediante transferencia bancaria a la cuenta del cliente tras la inspección del artículo devuelto.',
      },
    ],
  },
  garantias: {
    title: 'Información de garantías',
    sections: [
      {
        heading: 'Garantía legal de 3 años',
        body: 'Todos los electrodomésticos y artículos vendidos por CASAVERA cuentan con la garantía legal de conformidad de 3 años vigente en España para consumidores particulares.',
      },
    ],
  },
  envios: {
    title: 'Información de envíos',
    sections: [
      {
        heading: 'Plazos y cobertura',
        body: 'Realizamos envíos a toda España peninsular y Baleares. El plazo de preparación comienza tras la confirmación del abono bancario en cuenta.',
      },
    ],
  },
};

export function ContactView({ settings }: { settings: GeneralSettings }) {
  return (
    <main className="max-w-[960px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
        <span className="text-[#A6894E]">N°01</span> — Atención al cliente
      </p>
      <h1 className="font-serif-display text-[clamp(2.4rem,5vw,3.6rem)] font-medium leading-[1.02] text-[#141413]">Contacto</h1>
      <p className="text-sm text-[#5A5A56] mt-3 max-w-xl leading-relaxed">
        Estamos disponibles para ayudarte con dudas sobre especificaciones técnicas, transferencias bancarias, justificantes de pago y seguimiento de entregas en España.
      </p>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E5E5E0] pt-10">
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Phone className="w-4 h-4 text-[#876E3A] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#5A5A56]">Teléfono directo</p>
              <a href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`} className="text-lg font-mono font-medium text-[#141413] hover:text-[#876E3A]">
                {settings.supportPhone}
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#876E3A] mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs text-[#5A5A56]">Correo de atención</p>
              <a href={`mailto:${settings.supportEmail}`} className="text-sm font-medium text-[#141413] hover:text-[#876E3A]">
                {settings.supportEmail}
              </a>
            </div>
          </div>

          {settings.companyAddress && (
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#876E3A] mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs text-[#5A5A56]">Almacén central</p>
                <p className="text-sm font-medium text-[#141413] leading-relaxed">{settings.companyAddress}</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#F6F6F4] p-6 border border-[#E5E5E0] space-y-3 text-xs text-[#5A5A56]">
          <div className="flex items-center gap-2 text-[#141413] font-semibold">
            <ShieldCheck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
            <span>Verificación bancaria</span>
          </div>
          <p className="leading-relaxed">
            Para consultas sobre un justificante enviado, ten a mano tu código de pedido (<span className="font-mono text-[#141413]">CV-2027-XXXX</span>).
          </p>
          <div className="flex items-center gap-2 text-[#141413] font-semibold pt-2">
            <Truck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
            <span>Periodo comercial {settings.campaignPeriod || 'Enero – Abril 2027'}</span>
          </div>
          <p className="leading-relaxed">Horario de atención: lunes a viernes de 09:00 a 18:00 (CET).</p>
        </div>
      </div>

      {/* Trust FAQ — answers drawn from the store's real policies */}
      <section className="mt-14 border-t border-[#E5E5E0] pt-10">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-[#A6894E]">N°02</span> — Preguntas frecuentes
        </p>
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-8">
          Comprar con <em className="italic text-[#876E3A]">tranquilidad</em>
        </h2>
        <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
          {[
            {
              q: '¿Cómo pago mi pedido?',
              a: 'Por transferencia bancaria indicando tu código de pedido (CV-…) en el concepto. Sin comisiones ni pasarelas externas: verificamos el abono real en nuestra cuenta y preparamos tu envío.',
            },
            {
              q: '¿Cuánto tarda el envío?',
              a: 'La preparación comienza tras confirmar el pago. Enviamos a toda España peninsular y Baleares; el envío es gratuito desde 120 € y el plazo habitual de transporte es de 24–48 h adicionales.',
            },
            {
              q: '¿Puedo devolver un producto?',
              a: 'Sí: dispones de 14 días naturales desde la recepción para devolver el artículo en perfecto estado y con su embalaje original. Los reembolsos aprobados se abonan por transferencia bancaria.',
            },
            {
              q: '¿Qué garantía tienen los productos?',
              a: 'Todos los artículos incluyen la garantía legal de conformidad de 3 años para consumidores particulares en España, con el soporte directo de nuestro equipo.',
            },
          ].map((f, i) => (
            <div key={f.q}>
              <h3 className="text-sm font-semibold text-[#141413]">
                <span className="mr-2 text-xs font-semibold tracking-wide text-[#A6894E]">0{i + 1}</span>
                {f.q}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A5A56]">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export function LegalView({ pageKey, settings }: { pageKey: LegalPageKey; settings?: GeneralSettings }) {
  const doc = LEGAL_CONTENT[pageKey];
  return (
    <main className="max-w-[760px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
        <span className="text-[#A6894E]">N°01</span> — Documentación legal
      </p>
      <h1 className="font-serif-display text-[clamp(2.2rem,5vw,3.4rem)] font-medium leading-[1.05] text-[#141413] mb-8">{doc.title}</h1>
      <div className="space-y-8 border-t border-[#E5E5E0] pt-8">
        {doc.sections.map((section, idx) => (
          <section key={section.heading}>
            <h2 className="text-base font-semibold text-[#141413] mb-2"><span className="mr-2 text-xs font-semibold tracking-wide text-[#A6894E]">0{idx + 1}</span>{section.heading}</h2>
            <p className="text-sm text-[#5A5A56] leading-relaxed">{section.body}</p>
          </section>
        ))}
        {pageKey === 'aviso-legal' && settings?.companyAddress && (
          <section>
            <h2 className="text-base font-semibold text-[#141413] mb-2">Domicilio del almacén</h2>
            <p className="text-sm text-[#5A5A56] leading-relaxed">{settings.companyAddress}</p>
          </section>
        )}
      </div>
    </main>
  );
}
