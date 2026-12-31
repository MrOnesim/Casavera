import { useMemo, useState, type FormEvent } from 'react';
import { Calendar, Minus, Plus, Trash2, X } from 'lucide-react';
import { calculateCartTotals, formatEUR } from '../lib/commerce';
import type { CartItem, GeneralSettings, Promotion } from '../types';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: GeneralSettings;
  appliedPromo: Promotion | null;
  promoError: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onApplyPromo: (code: string) => Promise<void>;
  onRemovePromo: () => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  settings,
  appliedPromo,
  promoError,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onRemovePromo,
  onCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [applying, setApplying] = useState(false);

  if (!open) return null;

  const totals = calculateCartTotals(items, settings, appliedPromo);
  const remainingForFree = Math.max(0, settings.freeShippingThreshold - (totals.subtotal - totals.discount));

  // Estimated delivery date based on cart items stock and standard shipping
  const estimatedDelivery = useMemo(() => {
    const now = new Date();
    // Find the item with lowest stock to determine preparation time
    const minStock = items.length > 0 ? Math.min(...items.map(i => i.maxStock)) : 10;
    const prepDays = minStock > 10 ? 1 : 2; // More stock = faster prep
    const deliveryDays = 2; // Standard shipping to peninsula/Baleares
    const totalDays = prepDays + deliveryDays;
    const deliveryDate = new Date(now);
    deliveryDate.setDate(now.getDate() + totalDays);
    // Skip weekends
    if (deliveryDate.getDay() === 0) deliveryDate.setDate(deliveryDate.getDate() + 1); // Sunday -> Monday
    if (deliveryDate.getDay() === 6) deliveryDate.setDate(deliveryDate.getDate() + 2); // Saturday -> Monday
    return deliveryDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }, [items]);

  const handlePromo = async (e: FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    setApplying(true);
    await onApplyPromo(promoInput.trim().toUpperCase());
    setApplying(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compra"
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col border-l border-[#E5E5E0]">
        <div className="px-6 py-5 border-b border-[#E5E5E0] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">Cesta</p>
            <h2 className="font-serif-display text-[28px] leading-tight text-[#141413]">
              Tu carrito <span className="font-sans text-sm text-[#5A5A56] tabular-nums">({totals.itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar carrito"
            className="p-2 text-[#5A5A56] hover:text-[#141413] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <p className="font-serif-display text-2xl text-[#141413]">Tu carrito está vacío</p>
            <p className="text-sm text-[#5A5A56] mt-2">
              Añade productos del catálogo para preparar tu pedido por transferencia bancaria.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 px-6 py-3 bg-[#141413] text-white text-xs font-medium cursor-pointer"
            >
              Seguir explorando
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 bg-[#F6F6F4] border-b border-[#E5E5E0] text-xs text-[#5A5A56]">
              {remainingForFree === 0
                ? 'Envío gratuito incluido en tu pedido.'
                : `Añade ${formatEUR(remainingForFree)} más para disfrutar de envío gratuito.`}
            </div>

            <div className="flex-1 overflow-y-auto px-6 divide-y divide-[#E5E5E0]">
              {items.map((item) => (
                <div key={item.productId} className="py-5 flex gap-4">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-16 object-cover bg-[#F6F6F4] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-[#141413] leading-snug">{item.name}</p>
                        <p className="text-[11px] font-mono text-[#5A5A56] mt-0.5">{item.sku}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId)}
                        aria-label={`Eliminar ${item.name}`}
                        className="text-[#5A5A56] hover:text-[#B91C1C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-[#E5E5E0]">
                        <button
                          type="button"
                          aria-label={`Reducir cantidad de ${item.name}`}
                          onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                          className="p-1.5 text-[#141413] hover:bg-[#F6F6F4] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center text-xs tabular-nums">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          onClick={() => onUpdateQuantity(item.productId, Math.min(item.maxStock, item.quantity + 1))}
                          className="p-1.5 text-[#141413] hover:bg-[#F6F6F4] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#141413] tabular-nums">
                        {formatEUR(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 py-5 border-t border-[#E5E5E0] bg-[#F6F6F4] space-y-4">
              {appliedPromo ? (
                <div className="flex items-center justify-between text-xs border border-[#A6894E]/40 bg-white px-3 py-2">
                  <span>
                    Código <strong className="font-mono">{appliedPromo.code}</strong> aplicado
                  </span>
                  <button
                    type="button"
                    onClick={onRemovePromo}
                    className="text-[#5A5A56] hover:text-[#141413] underline cursor-pointer"
                  >
                    Quitar
                  </button>
                </div>
              ) : (
                <form onSubmit={handlePromo} className="space-y-1.5">
                  <div className="flex gap-2">
                    <label htmlFor="promo-code" className="sr-only">Código promocional</label>
                    <input
                      id="promo-code"
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Código promocional"
                      className="flex-1 px-3 py-2 bg-white border border-[#E5E5E0] text-xs uppercase font-mono focus:outline-none focus:border-[#141413]"
                    />
                    <button
                      type="submit"
                      disabled={applying}
                      className="px-4 py-2 border border-[#141413] bg-white text-xs font-medium hover:bg-[#141413] hover:text-white transition-colors cursor-pointer"
                    >
                      Aplicar
                    </button>
                  </div>
                  {promoError && <p className="text-[11px] text-[#B91C1C]">{promoError}</p>}
                </form>
              )}

              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[#5A5A56]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatEUR(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-[#876E3A]">
                    <span>Descuento</span>
                    <span className="tabular-nums">-{formatEUR(totals.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A5A56]">
                  <span>Gastos de envío</span>
                  <span className="tabular-nums">
                    {totals.shippingFee === 0 ? 'Gratis' : formatEUR(totals.shippingFee)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-[#141413] pt-2 border-t border-[#E5E5E0]">
                  <Calendar className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
                  <span className="font-medium">Pídelo hoy y recíbelo el</span>
                  <span className="font-semibold text-gold-text">{estimatedDelivery}</span>
                  <span className="text-xs text-[#5A5A56]">(península y Baleares)</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#141413] pt-2 border-t border-[#E5E5E0]">
                  <span>Total (IVA inc.)</span>
                  <span className="tabular-nums">{formatEUR(totals.total)}</span>
                </div>
                <p className="text-[11px] text-[#5A5A56] tabular-nums">
                  Incluye {formatEUR(totals.vatIncluded)} de IVA ({settings.vatRate}%)
                </p>
              </div>

              <button
                type="button"
                onClick={onCheckout}
                className="w-full py-3.5 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] transition-colors cursor-pointer"
              >
                Finalizar compra
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
