import { Home, ShoppingBag } from 'lucide-react';
import type { AppView, GeneralSettings } from '../types';

interface NotFoundViewProps {
  settings: GeneralSettings;
  onNavigate: (view: AppView) => void;
}

export function NotFoundView({ settings, onNavigate }: NotFoundViewProps) {
  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-6 py-12">
      <div className="max-w-md w-full text-center border border-[#E5E5E0] p-10">
        <p className="text-xs tracking-[0.2em] text-[#A6894E] mb-3">CASAVERA</p>
        <h1 className="font-serif-display text-4xl text-[#141413] mb-3">404</h1>
        <h2 className="text-xl text-[#141413] mb-4">Página no encontrada</h2>
        <p className="text-sm text-[#5A5A56] mb-8 leading-relaxed">
          La página que buscas no existe o se ha movido. Explora nuestro catálogo o vuelve al inicio.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 px-6 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Volver al inicio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="flex items-center gap-2 px-6 py-3 border border-[#141413] text-[#141413] text-xs font-medium tracking-wide hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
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
