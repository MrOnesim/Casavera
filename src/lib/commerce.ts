import type {
  CartItem,
  GeneralSettings,
  PaymentStatus,
  ProductAvailability,
  Promotion,
  ShippingStatus,
} from '../types';

export const DEFAULT_GENERAL_SETTINGS: GeneralSettings = {
  storeName: 'CASAVERA',
  supportPhone: '+34 742 08 48 22',
  supportEmail: 'atencion@casavera.es',
  maxReceiptSizeMb: 5,
  shippingFee: 6.9,
  freeShippingThreshold: 120,
  vatRate: 21,
  campaignPeriod: 'Enero – Abril 2027',
  companyAddress: 'España — Atención comercial online',
  companyCIF: 'B12345678',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pendiente_de_pago: 'Pendiente de pago',
  justificante_recibido: 'Justificante recibido',
  pago_en_revision: 'Pago en revisión',
  pago_confirmado: 'Pago confirmado',
  pago_rechazado: 'Pago rechazado',
  reembolso_pendiente: 'Reembolso pendiente',
  reembolsado: 'Reembolsado',
};

export const SHIPPING_STATUS_LABELS: Record<ShippingStatus, string> = {
  pendiente: 'Pendiente de preparación',
  preparando: 'Pedido preparado',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const AVAILABILITY_LABELS: Record<ProductAvailability, string> = {
  en_stock: 'En stock',
  pocas_unidades: 'Pocas unidades',
  agotado: 'Agotado',
};

export function formatEUR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function isPromotionExpired(expiresAt?: string, now = Date.now()): boolean {
  if (!expiresAt) return false;
  const expiration = /^\d{4}-\d{2}-\d{2}$/.test(expiresAt)
    ? Date.parse(`${expiresAt}T23:59:59.999Z`)
    : Date.parse(expiresAt);
  return !Number.isFinite(expiration) || expiration < now;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  vatIncluded: number;
  itemCount: number;
}

export function calculateCartTotals(
  items: Pick<CartItem, 'price' | 'quantity'>[],
  settings: Pick<GeneralSettings, 'shippingFee' | 'freeShippingThreshold' | 'vatRate'>,
  promo?: Promotion | null
): CartTotals {
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + Math.max(0, item.price) * Math.max(0, item.quantity), 0)
  );
  const itemCount = items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);

  let discount = 0;
  if (promo && promo.active && !isPromotionExpired(promo.expiresAt) && subtotal >= promo.minSubtotal && subtotal > 0) {
    if (promo.discountType === 'percent') {
      discount = roundCurrency((subtotal * Math.min(100, Math.max(0, promo.discountValue))) / 100);
    } else {
      discount = roundCurrency(Math.min(subtotal, Math.max(0, promo.discountValue)));
    }
  }

  const afterDiscount = Math.max(0, roundCurrency(subtotal - discount));
  const shippingFee =
    afterDiscount === 0
      ? 0
      : afterDiscount >= settings.freeShippingThreshold
      ? 0
      : roundCurrency(Math.max(0, settings.shippingFee));

  const total = roundCurrency(afterDiscount + shippingFee);
  const vatRate = Math.max(0, settings.vatRate || 21);
  const vatIncluded = roundCurrency(total - total / (1 + vatRate / 100));

  return { subtotal, discount, shippingFee, total, vatIncluded, itemCount };
}

export function computeAvailability(stock: number): ProductAvailability {
  if (stock <= 0) return 'agotado';
  if (stock <= 5) return 'pocas_unidades';
  return 'en_stock';
}

export function generateOrderCode(now: Date = new Date(), randomSuffix?: string): string {
  const year = now.getFullYear();
  const suffix = (
    randomSuffix || Math.random().toString(36).slice(2, 8).toUpperCase()
  ).replace(/[^A-Z0-9]/g, '').slice(0, 6).padEnd(4, '0');
  return `CV-${year}-${suffix}`;
}

export interface ReceiptValidationInput {
  mimeType: string;
  fileSize: number;
  maxSizeMb: number;
  transferDate: string;
  transferAmount: number;
  transferReference: string;
}

export function validateReceiptSubmission(input: ReceiptValidationInput): { valid: boolean; error?: string } {
  const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
  if (!allowed.includes(input.mimeType)) {
    return { valid: false, error: 'Formato no admitido. Usa JPG, JPEG, PNG o PDF.' };
  }
  const maxBytes = Math.max(1, input.maxSizeMb) * 1024 * 1024;
  if (input.fileSize <= 0 || input.fileSize > maxBytes) {
    return { valid: false, error: `El archivo supera el tamaño máximo de ${input.maxSizeMb} MB.` };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.transferDate.trim())) {
    return { valid: false, error: 'Introduce una fecha de transferencia válida.' };
  }
  if (!Number.isFinite(input.transferAmount) || input.transferAmount <= 0) {
    return { valid: false, error: 'El importe transferido debe ser mayor que 0 €.' };
  }
  if (input.transferReference.trim().length < 2) {
    return { valid: false, error: 'Indica la referencia o concepto de la transferencia.' };
  }
  return { valid: true };
}

export function isValidSpanishPostalCode(code: string): boolean {
  return /^(?:0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(code.trim());
}

export function isValidEmail(email: string): boolean {
  return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
}

export function isValidIbanFormat(iban: string): boolean {
  const normalized = iban.replace(/\s+/g, '').toUpperCase();
  return /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(normalized);
}


/** Catégories mises en avant en tête de boutique : trottinettes (mobilidad),
 *  puis consoles PS, manettes et jeux (gaming). Rang 0 = affiché en premier. */
export const SPOTLIGHT_CATEGORY_IDS: readonly string[] = ['mobilidad', 'gaming'];

export function spotlightRank(categoryId?: string | null): number {
  const index = SPOTLIGHT_CATEGORY_IDS.indexOf(categoryId ?? '');
  return index === -1 ? SPOTLIGHT_CATEGORY_IDS.length : index;
}

/** Ordre « vitrine » : catégories spotlight d'abord, puis produits featured.
 *  Le tri JavaScript étant stable, l'ordre d'origine est conservé à rang égal. */
export function bySpotlightThenFeatured(
  a: { categoryId: string; featured?: boolean },
  b: { categoryId: string; featured?: boolean },
): number {
  const rankDiff = spotlightRank(a.categoryId) - spotlightRank(b.categoryId);
  if (rankDiff !== 0) return rankDiff;
  return Number(b.featured ?? false) - Number(a.featured ?? false);
}

export function filterProducts<T extends { name: string; sku: string; brand?: string; categoryId: string; price: number; published: boolean; stock: number; isOffer?: boolean }>(
  products: T[],
  options: {
    query?: string;
    categoryId?: string;
    onlyOffers?: boolean;
    inStockOnly?: boolean;
    maxPrice?: number;
    sort?: 'featured' | 'price_asc' | 'price_desc' | 'name_asc';
  }
): T[] {
  const q = (options.query || '').trim().toLowerCase();
  const filtered = products.filter((p) => {
    if (!p.published) return false;
    if (options.categoryId && options.categoryId !== 'all' && p.categoryId !== options.categoryId) {
      return false;
    }
    if (options.onlyOffers && !p.isOffer) return false;
    if (options.inStockOnly && p.stock <= 0) return false;
    if (typeof options.maxPrice === 'number' && options.maxPrice > 0 && p.price > options.maxPrice) {
      return false;
    }
    if (q) {
      const hay = `${p.name} ${p.sku} ${p.brand || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (options.sort === 'price_asc') return [...filtered].sort((a, b) => a.price - b.price);
  if (options.sort === 'price_desc') return [...filtered].sort((a, b) => b.price - a.price);
  if (options.sort === 'name_asc') return [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  // Tri par défaut (« destacado ») : mobilité et gaming en tête de catalogue.
  return [...filtered].sort((a, b) =>
    bySpotlightThenFeatured(
      a as { categoryId: string; featured?: boolean },
      b as { categoryId: string; featured?: boolean },
    ),
  );
}

export function canTransitionPaymentStatus(
  from: PaymentStatus,
  to: PaymentStatus,
  isAdmin: boolean
): boolean {
  if (isAdmin) return true;
  return (from === 'pendiente_de_pago' || from === 'pago_rechazado') && to === 'justificante_recibido';
}

// Every product must show between 3 and 5 photos (main image + gallery).
export const MIN_PRODUCT_IMAGES = 3;
export const MAX_PRODUCT_IMAGES = 5;

export function countProductImages(imageUrl: string, gallery: string[] = []): number {
  return new Set([imageUrl, ...gallery].map((u) => u.trim()).filter(Boolean)).size;
}

export function productImageCountError(imageUrl: string, gallery: string[] = []): string | null {
  const count = countProductImages(imageUrl, gallery);
  if (count < MIN_PRODUCT_IMAGES) {
    return `Cada producto necesita al menos ${MIN_PRODUCT_IMAGES} imágenes (ahora tiene ${count}).`;
  }
  if (count > MAX_PRODUCT_IMAGES) {
    return `Un producto admite como máximo ${MAX_PRODUCT_IMAGES} imágenes (ahora tiene ${count}).`;
  }
  return null;
}
