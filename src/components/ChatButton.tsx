import { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, Phone, Mail } from 'lucide-react';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';
import './ChatButton.css';

interface ChatButtonProps {
  settings: {
    supportPhone: string;
    supportEmail: string;
  };
}

export function ChatButton({ settings }: ChatButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const fabRef = useRef<HTMLButtonElement>(null);

  // Show notification badge after 10 seconds if not interacted
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!hasInteracted) {
        setHasInteracted(true);
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [hasInteracted]);

  // Focus trapping for the chat panel
  useEffect(() => {
    if (!isOpen) return;

    // Store the previously focused element
    previousActiveElement.current = document.activeElement as HTMLElement;

    // Focus the close button when panel opens
    const closeButton = panelRef.current?.querySelector('button[aria-label="Cerrar"]') as HTMLElement;
    if (closeButton) {
      closeButton.focus();
    }

    // Trap focus within the panel
    const handleKeyDown = (e: KeyboardEvent) => {
      // Close on Escape (check first before Tab logic)
      if (e.key === 'Escape') {
        setIsOpen(false);
        return;
      }

      if (e.key !== 'Tab') return;

      const focusableElements = Array.from(
        panelRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]):not([aria-hidden="true"]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]):not([aria-hidden="true"])'
        ) || []
      );

      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus to FAB when panel closes
      if (previousActiveElement.current && previousActiveElement.current !== fabRef.current) {
        previousActiveElement.current.focus();
      } else if (fabRef.current) {
        fabRef.current.focus();
      }
    };
  }, [isOpen]);

  const openWhatsApp = () => {
    const phone = settings.supportPhone.replace(/\s+/g, '');
    const message = encodeURIComponent('Hola, tengo una consulta sobre un producto de CASAVERA.');
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    setIsOpen(false);
  };

  const openPhone = () => {
    window.location.href = `tel:${settings.supportPhone.replace(/\s+/g, '')}`;
    setIsOpen(false);
  };

  const openEmail = () => {
    window.location.href = `mailto:${settings.supportEmail}`;
    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? 'Cerrar opciones de contacto' : 'Abrir opciones de contacto'}
        aria-expanded={isOpen}
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center w-14 h-14 rounded-full bg-[#141413] text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-[#2a2a27] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
      >
        {isOpen ? (
          <X className="w-6 h-6" aria-hidden="true" />
        ) : (
          <MessageSquare className="w-6 h-6" aria-hidden="true" />
        )}
        {hasInteracted && !isOpen && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#A6894E] text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
            1
          </span>
        )}
      </button>

      {/* Contact Options Panel */}
      {isOpen && (
        <div
          ref={panelRef}
          className="fixed bottom-6 right-6 z-40 w-72 animate-slide-up"
          role="dialog"
          aria-label="Opciones de contacto"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-[#E5E5E0] shadow-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E5E0] flex items-center justify-between">
              <h3 className="font-medium text-[#141413]">¿Cómo podemos ayudarte?</h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar"
                className="p-1 text-[#5A5A56] hover:text-[#141413] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 space-y-2">
              <button
                type="button"
                onClick={openWhatsApp}
                className="w-full flex items-center gap-3 px-3 py-3 bg-[#25D366]/10 border border-[#25D366]/20 rounded-lg text-left hover:bg-[#25D366]/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
              >
                <div className="w-10 h-10 rounded-lg bg-[#25D366] flex items-center justify-center">
                  <Send className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-[#141413] text-sm">WhatsApp</p>
                  <p className="text-xs text-[#5A5A56]">Respuesta en minutos</p>
                </div>
              </button>

              <button
                type="button"
                onClick={openPhone}
                className="w-full flex items-center gap-3 px-3 py-3 bg-[#141413]/10 border border-[#141413]/20 rounded-lg text-left hover:bg-[#141413]/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
              >
                <div className="w-10 h-10 rounded-lg bg-[#141413] flex items-center justify-center">
                  <Phone className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-[#141413] text-sm">Llamar ahora</p>
                  <p className="text-xs text-[#5A5A56]">Lunes a viernes 9:00-18:00</p>
                </div>
              </button>

              <button
                type="button"
                onClick={openEmail}
                className="w-full flex items-center gap-3 px-3 py-3 bg-[#A6894E]/10 border border-[#A6894E]/20 rounded-lg text-left hover:bg-[#A6894E]/20 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
              >
                <div className="w-10 h-10 rounded-lg bg-[#A6894E] flex items-center justify-center">
                  <Mail className="w-5 h-5 text-white" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-medium text-[#141413] text-sm">Email</p>
                  <p className="text-xs text-[#5A5A56]">Respuesta en 24h laborables</p>
                </div>
              </button>
            </div>

            <div className="px-4 py-3 border-t border-[#E5E5E0] bg-[#F6F6F4]">
              <p className="text-[11px] text-[#5A5A56] text-center">
                Atención personalizada sin bots · Equipo en España
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}