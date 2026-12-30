import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import type { AppView } from '../types';

interface HeaderProps {
  currentView: AppView;
  cartCount: number;
  onNavigate: (view: AppView) => void;
  onOpenCart: () => void;
}

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'catalog', label: 'Catálogo' },
  { view: 'offers', label: 'Ofertas' },
  { view: 'tracking', label: 'Seguimiento' },
  { view: 'contact', label: 'Contacto' },
  { view: 'admin', label: 'Admin' },
];

export function Header({ currentView, cartCount, onNavigate, onOpenCart }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E5E5E0]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-serif-display text-[22px] font-semibold tracking-[0.14em] text-[#141413] whitespace-nowrap shrink-0 cursor-pointer sm:text-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A6894E]"
        >
          CASAVERA<span className="text-[#A6894E]" aria-hidden="true">.</span>
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#5A5A56]">
          {NAV_ITEMS.map((item, idx) => {
            const active = currentView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A6894E] ${
                  active ? 'text-[#141413]' : 'hover:text-[#141413]'
                }`}
              >
                <span className="mr-1 align-super text-[9px] font-semibold tracking-wide text-[#A6894E]">
                  0{idx + 1}
                </span>
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#A6894E]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action (Shopping Bag) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrito (${cartCount} artículos)`}
            className="flex items-center gap-2 px-4 py-2 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden tabular-nums min-[420px]:inline">Carrito ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-[#141413] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navegación móvil"
          className="md:hidden border-t border-[#E5E5E0] bg-white px-5 py-4 flex flex-col gap-1"
        >
          {NAV_ITEMS.map((item, idx) => (
            <button
              key={item.view}
              type="button"
              onClick={() => handleNav(item.view)}
              className={`flex items-baseline gap-3 text-left py-3 px-2 border-b border-[#F1F1EE] last:border-b-0 cursor-pointer ${
                currentView === item.view ? 'text-[#141413]' : 'text-[#5A5A56]'
              }`}
            >
              <span className="text-[10px] font-semibold tracking-wide text-[#A6894E]">0{idx + 1}</span>
              <span className="font-serif-display text-xl">{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
