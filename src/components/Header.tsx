import { useState } from 'react';
import { Menu, Phone, ShieldCheck, ShoppingBag, Truck, X, User, LogOut } from 'lucide-react';
import type { AppView, GeneralSettings } from '../types';

interface HeaderProps {
  currentView: AppView;
  cartCount: number;
  settings: GeneralSettings;
  onNavigate: (view: AppView) => void;
  onOpenCart: () => void;
  user?: { email?: string | null } | null;
  authReady?: boolean;
  onLogin: () => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{ view: AppView; label: string }> = [
  { view: 'catalog', label: 'Catálogo' },
  { view: 'offers', label: 'Ofertas' },
  { view: 'tracking', label: 'Seguimiento' },
  { view: 'contact', label: 'Contacto' },
  { view: 'admin', label: 'Admin' },
];

export function Header({
  currentView,
  cartCount,
  settings,
  onNavigate,
  onOpenCart,
  user,
  authReady,
  onLogin,
  onLogout,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Trust strip — shipping / guarantee / phone always visible */}
      <div className="bg-[#141413] text-white/85">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-6 gap-y-1 px-5 py-1.5 text-[11px] md:px-10">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5 text-[#E7CF9B]" aria-hidden="true" />
            Envío gratis desde {settings.freeShippingThreshold} €
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E7CF9B]" aria-hidden="true" />
            Garantía legal · 3 años
          </span>
          <a
            href={`tel:${settings.supportPhone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <Phone className="h-3.5 w-3.5 text-[#E7CF9B]" aria-hidden="true" />
            {settings.supportPhone}
          </a>
        </div>
      </div>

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
          {!authReady && (
            <span className="text-[10px] text-[#5A5A56]">Cargando…</span>
          )}
          {authReady && !user ? (
            <button
              type="button"
              onClick={() => {
                onNavigate('auth');
                setMobileOpen(false);
              }}
              className="relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A6894E] hover:text-[#141413]"
            >
              <span className="mr-1 align-super text-[9px] font-semibold tracking-wide text-[#A6894E]">06</span>
              Iniciar sesión
            </button>
          ) : null}
          {user ? (
            <div className="relative group">
              <button
                type="button"
                onClick={() => {
                  onNavigate('account');
                  setMobileOpen(false);
                }}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A6894E] hover:text-[#141413] flex items-center gap-2"
              >
                <span className="mr-1 align-super text-[9px] font-semibold tracking-wide text-[#A6894E]">06</span>
                <span className="hidden md:inline">Mi cuenta</span>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-[#A6894E]/10 text-[#876E3A]">
                  <User className="h-3 w-3" aria-hidden="true" />
                </span>
              </button>
              <nav
                aria-label="Menú de cuenta"
                className="absolute right-0 mt-2 w-48 bg-white border border-[#E5E5E0] rounded-lg shadow-lg py-2 hidden group-hover:block z-50"
              >
                <a
                  href="#"
                  className="block px-4 py-2 text-xs text-[#141413] hover:bg-[#F6F6F4] cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('account');
                    setMobileOpen(false);
                  }}
                >
                  Mi perfil
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setMobileOpen(false);
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-[#141413] hover:bg-[#F6F6F4] cursor-pointer"
                >
                  Cerrar sesión
                </button>
              </nav>
            </div>
          ) : null}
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
          {!authReady && (
            <div className="py-3 px-2 text-[10px] text-[#5A5A56] border-b border-[#F1F1EE]">
              Cargando sesión…
            </div>
          )}
          {authReady && !user && (
            <button
              type="button"
              onClick={() => {
                onNavigate('auth');
                setMobileOpen(false);
              }}
              className="flex items-baseline gap-3 text-left py-3 px-2 border-b border-[#F1F1EE] last:border-b-0 cursor-pointer text-[#141413]"
            >
              <span className="text-[10px] font-semibold tracking-wide text-[#A6894E]">06</span>
              <span className="font-serif-display text-xl">Iniciar sesión</span>
            </button>
          )}
          {user && (
            <div className="py-3 px-2 border-b border-[#F1F1EE]">
              <button
                type="button"
                onClick={() => {
                  onNavigate('account');
                  setMobileOpen(false);
                }}
                className="flex items-baseline gap-3 text-left py-3 px-2 border-b border-[#F1F1EE] last:border-b-0 cursor-pointer text-[#141413]"
              >
                <span className="text-[10px] font-semibold tracking-wide text-[#A6894E]">06</span>
                <span className="font-serif-display text-xl">Mi cuenta</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  setMobileOpen(false);
                }}
                className="flex items-baseline gap-3 text-left py-3 px-2 cursor-pointer text-[#141413]"
              >
                <span className="text-[10px] font-semibold tracking-wide text-[#A6894E]">07</span>
                <span className="font-serif-display text-xl">Cerrar sesión</span>
              </button>
            </div>
          )}
        </nav>
      )}
      </header>
    </>
  );
}
