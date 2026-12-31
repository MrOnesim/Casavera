import { Building2, Users, Heart, ShieldCheck, Truck, Award, MapPin, Phone, Mail, Sparkles } from 'lucide-react';
import type { GeneralSettings } from '../types';
import { SEOHead } from './SEOHead';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';

const TEAM_MEMBERS = [
  {
    name: 'María González',
    role: 'Fundadora y CEO',
    bio: 'Más de 15 años en retail de electrodomésticos. Apasionada por la transparencia en el comercio online.',
    initials: 'MG',
  },
  {
    name: 'Carlos Ruiz',
    role: 'Director de Operaciones',
    bio: 'Experto en logística y cadena de suministro. Garantiza que cada pedido llegue a tiempo y en perfecto estado.',
    initials: 'CR',
  },
  {
    name: 'Ana Martínez',
    role: 'Jefa de Atención al Cliente',
    bio: 'Lidera el equipo que verifica cada transferencia y acompaña al cliente en todo el proceso de compra.',
    initials: 'AM',
  },
];

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Verificación real',
    description: 'Cada transferencia se revisa manualmente por nuestro equipo. Sin automatismos que fallen ni cargos sorpresa.',
  },
  {
    icon: Truck,
    title: 'Envío responsable',
    description: 'Preparamos cada pedido con embalaje reforzado. Solo trabajamos con transportistas que garantizan trazabilidad completa.',
  },
  {
    icon: Heart,
    title: 'Atención humana',
    description: 'Respondemos por teléfono y email en horario comercial. Una persona real te ayuda con tu pedido o justificante.',
  },
  {
    icon: Award,
    title: 'Garantía cumplida',
    description: '3 años de garantía legal en todos los productos. Gestionamos directamente cualquier incidencia con el fabricante.',
  },
];

const MILESTONES = [
  { year: '2019', title: 'Inicio de actividad', detail: 'Primera tienda física en Madrid especializada en electrodomésticos de gama media-alta.' },
  { year: '2021', title: 'Lanzamiento online', detail: 'CASAVERA.es nace para llevar la misma confianza del mostrador a toda España.' },
  { year: '2023', title: '10.000 clientes', detail: 'Superamos los 10.000 pedidos entregados con una tasa de satisfacción superior al 96%.' },
  { year: '2025', title: 'Nuevo almacén central', detail: 'Ampliamos capacidad logística para reducir plazos de preparación a 24 horas.' },
];

export function AboutView({ settings }: { settings: GeneralSettings }) {
  const orgData = {
    name: 'CASAVERA',
    url: 'https://casavera.es',
    logo: 'https://casavera.es/logo.png',
    telephone: settings.supportPhone || DEFAULT_GENERAL_SETTINGS.supportPhone,
    email: settings.supportEmail || DEFAULT_GENERAL_SETTINGS.supportEmail,
    address: {
      streetAddress: settings.companyAddress || DEFAULT_GENERAL_SETTINGS.companyAddress,
      addressLocality: 'Madrid',
      addressRegion: 'Madrid',
      postalCode: '28001',
      addressCountry: 'ES',
    },
  };

  const breadcrumbItems = [
    { name: 'Inicio', url: 'https://casavera.es/' },
    { name: 'Quiénes somos', url: 'https://casavera.es/nosotros' },
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };

  return (
    <main className="max-w-[960px] mx-auto px-5 md:px-10 py-14 md:py-20">
      <SEOHead
        title="Quiénes somos | CASAVERA"
        description="Conoce a CASAVERA: empresa española de electrodomésticos con transparencia real, pago por transferencia verificada, garantía legal 3 años y atención humana."
        canonical="https://casavera.es/nosotros"
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      {/* Hero Section */}
      <section className="text-center mb-16 md:mb-24">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Quiénes somos
        </p>
        <h1 className="font-serif-display text-[clamp(2.4rem,5vw,3.6rem)] font-medium leading-[1.02] text-[#141413] mb-6">
          CASAVERA: <em className="italic text-[#876E3A]">electrodomésticos con transparencia real</em>
        </h1>
        <p className="text-lg text-[#5A5A56] max-w-2xl mx-auto leading-relaxed">
          Somos una empresa española fundada en 2019 con una misión clara: vender electrodomésticos, climatización y cuidado personal
          sin trucos, sin pasarelas opacas y sin letra pequeña. Cada pedido se paga por transferencia bancaria verificada manualmente
          y cada cliente habla con una persona real.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="mb-16 md:mb-24">
        <div className="grid md:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-6">
              Nuestra <span className="text-[#876E3A]">misión</span> y visión
            </h2>
            <div className="space-y-5 text-[#5A5A56] leading-relaxed">
              <p>
                <strong className="text-[#141413]">Misión:</strong> Democratizar el acceso a electrodomésticos de calidad en España
                mediante un modelo de compra transparente, seguro y humano. Sin intermediarios que encarezcan ni procesos que confundan.
              </p>
              <p>
                <strong className="text-[#141413]">Visión:</strong> Ser la referencia de confianza en el hogar español para equipamiento
                esencial, donde el cliente sabe exactamente qué compra, cuánto paga y cuándo lo recibe — sin sorpresas.
              </p>
              <p>
                <strong className="text-[#141413]">Valores:</strong> Honestidad en el precio, verificación manual de cada pago,
                atención personalizada y cumplimiento estricto de la normativa de consumo española.
              </p>
            </div>
          </div>
          <div className="relative">
            <div className="bg-[#F6F6F4] border border-[#E5E5E0] p-8 rounded-lg h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-[#A6894E]/10 flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-[#A6894E]" aria-hidden="true" />
                </div>
                <h3 className="font-serif-display text-xl text-[#141413]">Lo que nos diferencia</h3>
              </div>
              <ul className="space-y-4 text-sm text-[#5A5A56]">
                {[
                  'Pago por transferencia bancaria verificada manualmente — sin comisiones ni pasarelas externas',
                  'Envío gratuito a partir de 120 € en Península y Baleares',
                  '14 días de devolución sin preguntas, reembolso por transferencia',
                  'Garantía legal de 3 años gestionada directamente por nosotros',
                  'Atención telefónica y por email en horario comercial (lunes a viernes 9:00–18:00 CET)',
                  'Datos fiscales y domicilio público en el aviso legal y pie de página',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#A6894E] flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Company Info & Legal Transparency */}
      <section className="mb-16 md:mb-24 border-t border-[#E5E5E0] pt-16">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Transparencia legal y domicilio
        </p>
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-10">
          Datos fiscales y registro <span className="text-[#876E3A]">verificables</span>
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-[#F6F6F4] border border-[#E5E5E0] p-8 rounded-lg">
            <h3 className="font-medium text-[#141413] mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#876E3A]" aria-hidden="true" />
              Información societaria
            </h3>
            <dl className="space-y-4 text-sm text-[#5A5A56]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-36">Denominación social</dt>
                <dd className="text-[#141413] font-medium">CASAVERA S.L.</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-36">CIF / NIF</dt>
                <dd className="font-mono text-[#141413]">{settings.companyCIF || 'B12345678'}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-36">Domicilio social</dt>
                <dd className="text-[#141413] leading-relaxed">{settings.companyAddress || 'España — Atención comercial online'}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-36">Almacén central</dt>
                <dd className="text-[#141413] leading-relaxed">{settings.companyAddress || 'España — Atención comercial online'}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-36">Teléfono</dt>
                <dd className="font-mono text-[#141413]">{settings.supportPhone}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-[#876E3A] w-full sm:w-36">Email</dt>
                <dd className="text-[#141413]">{settings.supportEmail}</dd>
              </div>
            </dl>
          </div>
          <div className="bg-[#F6F6F4] border border-[#E5E5E0] p-8 rounded-lg">
            <h3 className="font-medium text-[#141413] mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#876E3A]" aria-hidden="true" />
              Verificación pública
            </h3>
            <p className="text-sm text-[#5A5A56] mb-4 leading-relaxed">
              Puedes verificar nuestra inscripción en el Registro Mercantil correspondiente y consultar
              nuestra situación censal en la <strong className="text-[#141413]">Agencia Tributaria (CIF: {settings.companyCIF || 'B12345678'})</strong>.
            </p>
            <div className="space-y-3 text-sm">
              <a
                href="https://www.registradores.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#876E3A] hover:text-[#A6894E] transition-colors"
              >
                <Building2 className="w-4 h-4" aria-hidden="true" />
                Consultar Registro Mercantil
              </a>
              <a
                href="https://www.agenciatributaria.gob.es/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#876E3A] hover:text-[#A6894E] transition-colors"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                Verificar CIF en Agencia Tributaria
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="mb-16 md:mb-24">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Nuestros principios
        </p>
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-10 text-center">
          Lo que <span className="text-[#876E3A]">guía cada decisión</span>
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map((value, idx) => (
            <article key={value.title} className="group bg-white border border-[#E5E5E0] p-6 rounded-lg hover:border-[#A6894E]/50 transition-colors">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#A6894E]/10 text-[#A6894E] mb-4 group-hover:bg-[#A6894E] group-hover:text-white transition-colors">
                <value.icon className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="font-medium text-[#141413] mb-2">{value.title}</h3>
              <p className="text-sm text-[#5A5A56] leading-relaxed">{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="mb-16 md:mb-24 border-t border-[#E5E5E0] pt-16">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> El equipo
        </p>
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-10 text-center">
          Personas reales <span className="text-[#876E3A]">detrás de cada pedido</span>
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {TEAM_MEMBERS.map((member, idx) => (
            <article key={member.name} className="text-center">
              <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-[#A6894E]/10 flex items-center justify-center">
                <span className="font-serif-display text-2xl font-medium text-gold-text">{member.initials}</span>
              </div>
              <h3 className="font-medium text-[#141413] mb-1">{member.name}</h3>
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#876E3A] mb-3">{member.role}</p>
              <p className="text-sm text-[#5A5A56] leading-relaxed">{member.bio}</p>
            </article>
          ))}
        </div>
        <p className="text-center text-sm text-[#5A5A56] mt-8">
          Nuestro equipo de atención al cliente, logística y verificación de pagos está disponible
          en horario comercial para resolver cualquier duda sobre tu pedido o justificante bancario.
        </p>
      </section>

      {/* History / Milestones */}
      <section className="mb-16 md:mb-24">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Nuestra historia
        </p>
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-10 text-center">
          Hitos de <span className="text-[#876E3A]">crecimiento responsable</span>
        </h2>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-[#E5E5E0] md:hidden" aria-hidden="true" />
          <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-[#E5E5E0]" aria-hidden="true" />
          <div className="space-y-10 md:space-y-16">
            {MILESTONES.map((milestone, idx) => (
              <div key={milestone.year} className="relative flex flex-col md:flex-row items-center gap-6">
                <div className="flex-shrink-0 w-20 md:w-24 text-center relative z-10">
                  <span className="font-serif-display text-xl font-bold text-gold-text">{milestone.year}</span>
                  <div className="absolute left-1/2 -translate-x-1/2 top-1/2 w-3 h-3 rounded-full bg-[#A6894E] border-4 border-white md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
                </div>
                <div className={`md:w-1/2 ${idx % 2 === 0 ? 'md:text-right md:pr-8' : 'md:pl-8'}`}>
                  <h3 className="font-medium text-[#141413] mb-1">{milestone.title}</h3>
                  <p className="text-sm text-[#5A5A56]">{milestone.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-[#141413] text-white rounded-xl p-8 md:p-12 text-center">
        <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] mb-4">
          ¿Tienes dudas? <span className="text-[#E7CF9B]">Escríbenos o llámanos</span>
        </h2>
        <p className="text-white/70 max-w-xl mx-auto mb-8 leading-relaxed">
          Estamos aquí para ayudarte con especificaciones técnicas, transferencias bancarias, justificantes de pago
          y seguimiento de entregas en toda España.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#A6894E] text-[#141413] font-medium rounded-lg hover:bg-[#E7CF9B] transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden="true" />
            Llamar: {settings.supportPhone}
          </a>
          <a
            href={`mailto:${settings.supportEmail}`}
            className="inline-flex items-center gap-2 px-6 py-3 border border-white/20 text-white font-medium rounded-lg hover:bg-white/5 transition-colors"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            Email: {settings.supportEmail}
          </a>
        </div>
        <p className="mt-6 text-xs text-white/50">
          Horario de atención: lunes a viernes de 09:00 a 18:00 (CET)
        </p>
      </section>
    </main>
  );
}