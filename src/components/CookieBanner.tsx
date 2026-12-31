import { useEffect, useState } from 'react';

const CONSENT_KEY = 'casavera_cookie_consent_v1';

interface CookieConsent {
  necessary: boolean;
  analytics: boolean;
  marketing: boolean;
  timestamp: number;
}

export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState<CookieConsent | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY);
      if (stored) {
        setConsent(JSON.parse(stored));
      } else {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, []);

  const acceptAll = () => {
    const next: CookieConsent = { necessary: true, analytics: true, marketing: true, timestamp: Date.now() };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    setConsent(next);
    setOpen(false);
  };

  const acceptNecessary = () => {
    const next: CookieConsent = { necessary: true, analytics: false, marketing: false, timestamp: Date.now() };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(next));
    setConsent(next);
    setOpen(false);
  };

  const toggle = (key: 'analytics' | 'marketing') => {
    setConsent((prev) => prev ? { ...prev, [key]: !prev[key] } : null);
  };

  // No consent yet → don't load analytics
  if (!consent) return null;

  return (
    <dialog
      open={open}
      className="fixed inset-0 z-[100] flex items-end justify-center pb-8 sm:items-center sm:justify-center md:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="bg-[#141413] text-white border border-[#A6894E]/30 p-6 rounded-none shadow-2xl w-full max-w-md sm:max-w-lg">
        <div className="flex flex-col gap-5">
          <div>
            <h3 className="text-lg font-serif-display font-semibold text-white mb-1">Cookies y privacidad</h3>
            <p className="text-xs text-white/70 leading-relaxed">
              Usamos cookies propias y de terceros para asegurar el funcionamiento del sitio, analizar el tráfico y mostrarte contenido relevante.
              Puedes aceptar todas las cookies o configurar tus preferencias. Más información en nuestra
              {' '}
              <a href="/cookies" className="text-[#A6894E] underline underline-offset-4 hover:text-white" onClick={() => setOpen(false)}>
                Política de cookies
              </a>
              .
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/85">Cookies analíticas</span>
              <button
                type="button"
                role="switch"
                aria-checked={consent.analytics}
                onClick={() => toggle('analytics')}
                className={`relative inline-flex w-10 h-5 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${consent.analytics ? 'bg-[#A6894E]' : 'bg-white/20'}`}
              >
                <span
                  className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                    consent.analytics ? 'translate-x-5' : 'translate-x-1'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-white/85">Cookies de marketing</span>
              <button
                type="button"
                role="switch"
                aria-checked={consent.marketing}
                onClick={() => toggle('marketing')}
                className={`relative inline-flex w-10 h-5 cursor-pointer rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${consent.marketing ? 'bg-[#A6894E]' : 'bg-white/20'}`}
              >
                <span
                  className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                    consent.marketing ? 'translate-x-5' : 'translate-x-1'
                  }`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          <div className="pt-5 flex flex-col sm:flex-row gap-3 justify-end">
            <button
              type="button"
              onClick={acceptNecessary}
              className="flex-1 px-4 py-2.5 border border-white/20 text-xs text-white hover:bg-white/10 transition-colors cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Solo necesarias
            </button>
            <button
              type="button"
              onClick={acceptAll}
              className="flex-1 px-4 py-2.5 bg-[#A6894E] text-xs font-medium text-white hover:bg-[#876E3A] transition-colors cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Aceptar todo
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
