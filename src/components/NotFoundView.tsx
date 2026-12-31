import { Home, ShoppingBag } from 'lucide-react';
import type { AppView, GeneralSettings } from '../types';
import { SEOHead } from './SEOHead';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';

interface NotFoundViewProps {
  settings: GeneralSettings;
  onNavigate: (view: AppView) => void;
}

export function NotFoundView({ settings, onNavigate }: NotFoundViewProps) {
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
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 py-12">
      <SEOHead
        title="Página no encontrada | CASAVERA"
        description="La página que buscas no existe o se ha movido. Explora nuestro catálogo de electrodomésticos o vuelve al inicio."
        canonical="https://casavera.es/404"
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      <div className="max-w-md w-full text-center border border-[#E5E5E0] p-10">
        <p className="text-xs tracking-[0.2em] text-gold-text mb-3">CASAVERA</p>
        <h1 className="font-serif-display text-4xl text-[#141413] mb-3">404</h1>
        <h2 className="text-xl text-[#141413] mb-4">Página no encontrada</h2>
        <p className="text-sm text-[#5A5A56] mb-8 leading-relaxed">
          La página que buscas no existe o se ha movido. Explora nuestro catálogo o vuelve al inicio.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 px-6 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Volver al inicio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="flex items-center gap-2 px-6 py-3 border border-[#141413] text-[#141413] text-xs font-medium tracking-wide hover:bg-[#141413] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            Ver catálogo
          </button>
        </div>
        <p className="mt-8 text-[11px] text-[#5A5A56]">
          ¿Necesitas ayuda? Contáctanos en <a href={`mailto:${settings.supportEmail}`} className="text-[#876E3A] hover:underline">{settings.supportEmail}</a> o llama al {settings.supportPhone}.
        </p>
      </div>
    </div>
  );
}
