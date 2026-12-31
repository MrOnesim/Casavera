import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, Copy, Upload, ShieldCheck, Truck, RotateCcw, UserCheck, Star } from 'lucide-react';
import {
  calculateCartTotals,
  formatEUR,
  generateOrderCode,
  isValidEmail,
  isValidSpanishPostalCode,
  validateReceiptSubmission,
} from '../lib/commerce';
import { createOrderWithTracking, submitPaymentReceipt } from '../lib/storeService';
import type { BankSettings, CartItem, Category, GeneralSettings, Product, Promotion } from '../types';
import type { User } from '@supabase/supabase-js';
import { SEOHead } from './SEOHead';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';
import { LazyImage } from './LazyImage';

interface CheckoutViewProps {
  items: CartItem[];
  settings: GeneralSettings;
  bankSettings: BankSettings | null;
  appliedPromo: Promotion | null;
  allProducts: Product[];
  categories: Category[];
  user?: User | null;
  onOrderCreated: (orderCode: string) => void;
  onClearCart: () => void;
  onGoTracking: (orderCode: string) => void;
  onBackToCatalog: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

const SPANISH_PROVINCES = [
  'Álava', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Ávila', 'Badajoz', 'Baleares',
  'Barcelona', 'Burgos', 'Cáceres', 'Cádiz', 'Cantabria', 'Castellón', 'Ciudad Real', 'Córdoba',
  'Cuenca', 'Girona', 'Granada', 'Guadalajara', 'Guipúzcoa', 'Huelva', 'Huesca', 'Jaén',
  'La Coruña', 'La Rioja', 'Las Palmas', 'León', 'Lleida', 'Lugo', 'Madrid', 'Málaga',
  'Murcia', 'Navarra', 'Ourense', 'Palencia', 'Pontevedra', 'Salamanca', 'Santa Cruz de Tenerife',
  'Segovia', 'Sevilla', 'Soria', 'Tarragona', 'Teruel', 'Toledo', 'Valencia', 'Valladolid',
  'Vizcaya', 'Zamora', 'Zaragoza', 'Ceuta', 'Melilla',
];

export function CheckoutView({
  items,
  settings,
  bankSettings,
  appliedPromo,
  allProducts,
  categories,
  user,
  onOrderCreated,
  onClearCart,
  onGoTracking,
  onBackToCatalog,
  onAddToCart,
}: CheckoutViewProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

  // Step 1: Personal
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState('');

  // Step 2: Address
  const [country, setCountry] = useState('España');
  const [province, setProvince] = useState('Madrid');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Order created state (Step 5: Transfer instructions + Receipt Upload)
  const [createdOrder, setCreatedOrder] = useState<{
    orderId: string;
    orderCode: string;
    total: number;
    recipientEmail: string;
  } | null>(null);
  const [creating, setCreating] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [error, setError] = useState('');

  // Receipt upload state
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [transferDate, setTransferDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [transferAmount, setTransferAmount] = useState('');
  const [senderName, setSenderName] = useState('');
  const [transferReference, setTransferReference] = useState('');
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const totals = calculateCartTotals(items, settings, appliedPromo);

  // Related products based on cart items' categories
  const relatedProducts = useMemo(() => {
    const cartCategories = new Set(items.map((item) => {
      const product = allProducts.find((p) => p.id === item.productId);
      return product?.categoryId;
    }).filter(Boolean));

    // Also consider relatedIds from products in cart
    const relatedIdsFromCart = new Set<string>();
    items.forEach((item) => {
      const product = allProducts.find((p) => p.id === item.productId);
      product?.relatedIds?.forEach((id) => relatedIdsFromCart.add(id));
    });

    // Filter published products not already in cart, prioritizing:
    // 1. Products with IDs in relatedIdsFromCart
    // 2. Products in same categories as cart items
    const cartProductIds = new Set(items.map((i) => i.productId));

    const candidates = allProducts
      .filter((p) => p.published && !cartProductIds.has(p.id))
      .sort((a, b) => {
        const aInRelated = relatedIdsFromCart.has(a.id) ? 1 : 0;
        const bInRelated = relatedIdsFromCart.has(b.id) ? 1 : 0;
        const aInCategory = a.categoryId && cartCategories.has(a.categoryId) ? 1 : 0;
        const bInCategory = b.categoryId && cartCategories.has(b.categoryId) ? 1 : 0;

        // Sort by: relatedIds first, then same category, then featured, then new
        if (aInRelated !== bInRelated) return bInRelated - aInRelated;
        if (aInCategory !== bInCategory) return bInCategory - aInCategory;
        if (a.featured !== b.featured) return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
        if (a.isNew !== b.isNew) return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return 0;
      })
      .slice(0, 4);

    return candidates;
  }, [items, allProducts]);

  useEffect(() => {
    if (createdOrder) {
      setTransferAmount(createdOrder.total.toFixed(2));
      setTransferReference(createdOrder.orderCode);
    }
  }, [createdOrder]);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      // Clipboard may be unavailable inside restricted iframes
    }
  };

  const validateStep1 = (): boolean => {
    if (fullName.trim().length < 2) {
      setError('Introduce tu nombre y apellidos.');
      return false;
    }
    if (!isValidEmail(email)) {
      setError('Introduce un correo electrónico válido.');
      return false;
    }
    if (phone.trim().length < 6) {
      setError('Introduce un número de teléfono válido.');
      return false;
    }
    setError('');
    return true;
  };

  const validateStep2 = (): boolean => {
    if (city.trim().length < 2) {
      setError('Introduce la ciudad de entrega.');
      return false;
    }
    if (country === 'España' && !isValidSpanishPostalCode(postalCode)) {
      setError('Introduce un código postal español válido de 5 dígitos.');
      return false;
    }
    if (address.trim().length < 4) {
      setError('Introduce la dirección completa de entrega.');
      return false;
    }
    setError('');
    return true;
  };

  const handleCreateOrder = async () => {
    if (items.length === 0 || creating) return;
    setError('');
    setCreating(true);
    try {
      const orderCode = generateOrderCode();
      const result = await createOrderWithTracking({
        orderCode,
        idempotencyKey,
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        shippingCountry: country,
        shippingProvince: province,
        shippingCity: city,
        shippingPostalCode: postalCode,
        shippingAddress: address,
        shippingNotes: notes || undefined,
        promoCode: appliedPromo?.code,
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          imageUrl: i.imageUrl,
        })),
        subtotal: totals.subtotal,
        shippingFee: totals.shippingFee,
        discount: totals.discount,
        total: totals.total,
      });

      setCreatedOrder({
        orderId: result.orderId,
        orderCode: result.orderCode,
        total: result.total,
        recipientEmail: email.trim().toLowerCase(),
      });
      onOrderCreated(result.orderCode);
      onClearCart();
      setStep(5);
    } catch (err) {
      console.error(err);
      setError('No se pudo registrar el pedido en la base de datos. Comprueba tus datos e inténtalo de nuevo.');
    } finally {
      setCreating(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setReceiptFile(null);
      return;
    }
    const maxBytes = settings.maxReceiptSizeMb * 1024 * 1024;
    if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
      setError('Formato no admitido. Sube un archivo JPG, JPEG, PNG o PDF.');
      setReceiptFile(null);
      return;
    }
    if (file.size > maxBytes) {
      setError(`El archivo supera el límite de ${settings.maxReceiptSizeMb} MB.`);
      setReceiptFile(null);
      return;
    }
    setError('');
    setReceiptFile(file);
  };

  const handleSubmitReceipt = async (e: FormEvent) => {
    e.preventDefault();
    if (!createdOrder) return;
    if (!receiptFile) {
      setError('Adjunta el justificante o captura de la transferencia.');
      return;
    }
    const amount = Number(transferAmount.replace(',', '.'));
    const validation = validateReceiptSubmission({
      mimeType: receiptFile.type,
      fileSize: receiptFile.size,
      maxSizeMb: settings.maxReceiptSizeMb,
      transferDate,
      transferAmount: amount,
      transferReference,
    });
    if (!validation.valid) {
      setError(validation.error || 'Revisa los datos del justificante.');
      return;
    }

    setError('');
    setUploadingReceipt(true);
    try {
      await submitPaymentReceipt({
        orderId: createdOrder.orderId,
        orderCode: createdOrder.orderCode,
        recipientEmail: createdOrder.recipientEmail,
        file: receiptFile,
        maxSizeMb: settings.maxReceiptSizeMb,
        transferDate,
        transferAmount: amount,
        senderName: senderName.trim() || undefined,
        transferReference: transferReference.trim(),
      });
      setStep(6);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar el justificante.');
    } finally {
      setUploadingReceipt(false);
    }
  };

  if (items.length === 0 && step < 5) {
    return (
      <main className="max-w-[760px] mx-auto px-5 py-20 text-center">
        <h1 className="font-serif-display text-3xl text-[#141413]">No hay productos en el carrito</h1>
        <p className="text-sm text-[#5A5A56] mt-3">
          Añade al menos un artículo del catálogo para iniciar el proceso de compra.
        </p>
        <button
          type="button"
          onClick={onBackToCatalog}
          className="mt-6 px-6 py-3 bg-[#141413] text-white text-xs font-medium cursor-pointer btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
        >
          Ir al catálogo
        </button>
      </main>
    );
  }

  // Visual progress steps (4 steps) - maps to internal steps 1-6
  const progressSteps = [
    { n: 1, label: 'Datos', short: 'Personales' },
    { n: 2, label: 'Envío', short: 'Dirección' },
    { n: 3, label: 'Pago', short: 'Transferencia' },
    { n: 4, label: 'Confirmación', short: 'Pedido' },
  ];

  // Map internal step (1-6) to visual progress step (1-4)
  const getVisualStep = (internalStep: number): number => {
    if (internalStep <= 2) return internalStep; // 1→1 (Datos), 2→2 (Envío)
    if (internalStep === 3) return 2; // Resumen → Envío (still in shipping phase)
    if (internalStep === 4) return 3; // Pago → Pago
    if (internalStep === 5) return 3; // Justificante → Pago (still in payment phase)
    return 4; // 6 → Confirmación
  };

  const visualStep = getVisualStep(step);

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
    { name: 'Carrito', url: 'https://casavera.es/carrito' },
    { name: 'Finalizar pedido', url: 'https://casavera.es/checkout' },
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };

  return (
    <main className="max-w-[1040px] mx-auto px-5 md:px-10 py-10 md:py-14">
      <SEOHead
        title="Finalizar pedido | CASAVERA"
        description="Completa tu compra en CASAVERA: datos personales, dirección de envío, pago por transferencia bancaria verificada y confirmación. Compra como invitado sin crear cuenta."
        canonical="https://casavera.es/checkout"
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      <div className="border-b border-[#E5E5E0] pb-6 mb-10">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Proceso de compra
        </p>
        <h1 className="font-serif-display text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05] text-[#141413]">
          {step <= 4 ? 'Finalizar pedido' : step === 5 ? 'Transferencia y justificante' : 'Justificante recibido'}
        </h1>

        {/* Progress Indicator: Datos → Envío → Pago → Confirmación */}
        <div className="mt-6 relative">
          {/* Connector line */}
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-[#E5E5E0] z-0" />
          <div
            className="absolute top-4 left-0 h-0.5 bg-[#A6894E] z-0 transition-all duration-300"
            style={{ width: `${((visualStep - 1) / (progressSteps.length - 1)) * 100}%` }}
          />

          <ol className="relative z-10 flex items-start justify-between" aria-label="Pasos del proceso de compra">
            {progressSteps.map((s, idx) => {
              const stepNum = idx + 1;
              const isActive = visualStep === stepNum;
              const isComplete = visualStep > stepNum;
              return (
                <li key={s.n} className="flex flex-col items-center w-full">
                  <div
                    className={`relative w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${
                      isActive
                        ? 'border-[#A6894E] bg-[#A6894E] text-white'
                        : isComplete
                        ? 'border-[#141413] bg-[#141413] text-white'
                        : 'border-[#E5E5E0] bg-white text-[#5A5A56]'
                    }`}
                    aria-current={isActive ? 'step' : undefined}
                  >
                    {isComplete && <Check className="w-4 h-4" aria-hidden="true" />}
                    {isActive && <span aria-hidden="true">{stepNum}</span>}
                  </div>
                  <div className="mt-2 text-center text-[10px] leading-tight">
                    <span className={`block font-medium ${isActive || isComplete ? 'text-[#141413]' : 'text-[#5A5A56]'}`}>
                      {s.label}
                    </span>
                    <span className="text-[#5A5A56]">{s.short}</span>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Security reassurance for payment steps */}
        {(step === 4 || step === 5) && (
          <div className="mt-6 p-4 bg-[#F6F6F4] border border-[#E5E5E0] rounded-lg">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#A6894E]/10 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
              </div>
              <div>
                <p className="font-medium text-[#141413] text-sm">Compra segura y verificada</p>
                <p className="text-xs text-[#5A5A56] mt-1 leading-relaxed">
                  Tu transferencia es verificada manualmente por nuestro equipo. No procesamos cargos automáticos ni usamos pasarelas externas.
                  <strong>Garantía legal 3 años</strong> · <strong>Devolución 14 días</strong> · <strong>Envío asegurado</strong>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Guest checkout notice */}
        {step === 1 && (
          <div className="mt-4 p-3 bg-white border border-[#E5E5E0] rounded-lg">
            <div className="flex items-center gap-2 text-xs text-[#5A5A56]">
              <UserCheck className="w-3.5 h-3.5 text-[#876E3A]" aria-hidden="true" />
              <span>Compra como invitado: no es necesario crear una cuenta. Solo necesitamos tus datos para el envío y la factura.</span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-6 p-4 border border-[#B91C1C]/40 bg-[#FEF2F2] text-xs text-[#991B1B]">
          {error}
        </div>
      )}

      {/* Etapa 1: Datos personales */}
      {step === 1 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5 min-h-0">
            <div>
              <label htmlFor="ck-name" className="block text-xs font-medium text-[#141413] mb-1.5">Nombre y apellidos *</label>
              <input
                id="ck-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ej. Elena Martínez López"
                className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus-visible:outline-none focus-visible:border-[#141413]"
              />
            </div>
            <div>
              <label htmlFor="ck-email" className="block text-xs font-medium text-[#141413] mb-1.5">Correo electrónico *</label>
              <input
                id="ck-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena@correo.es"
                className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus-visible:outline-none focus-visible:border-[#141413]"
              />
            </div>
            <div>
              <label htmlFor="ck-phone" className="block text-xs font-medium text-[#141413] mb-1.5">Teléfono *</label>
              <input
                id="ck-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+34 600 000 000"
                className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus-visible:outline-none focus-visible:border-[#141413]"
              />
            </div>
            <div className="pt-4">
              <button
                type="button"
                onClick={() => validateStep1() && setStep(2)}
                className="px-7 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
              >
                Continuar a dirección
              </button>
            </div>
          </div>

          <aside className="lg:col-span-5 sticky top-24 lg:top-32 bg-[#F6F6F4] p-6 border border-[#E5E5E0] space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <h2 className="text-sm font-semibold text-[#141413]">Tu pedido ({totals.itemCount})</h2>
            <ul className="divide-y divide-[#E5E5E0] text-xs max-h-56 overflow-y-auto">
              {items.map((item) => (
                <li key={item.productId} className="py-2.5 flex justify-between gap-3">
                  <span className="truncate">{item.name} × {item.quantity}</span>
                  <span className="tabular-nums font-medium shrink-0">{formatEUR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 text-xs pt-2 border-t border-[#E5E5E0]">
              <div className="flex justify-between text-[#5A5A56]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatEUR(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#876E3A]">
                  <span>Descuento ({appliedPromo?.code})</span>
                  <span className="tabular-nums">-{formatEUR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A5A56]">
                <span>Envío</span>
                <span className="tabular-nums">{totals.shippingFee === 0 ? 'Gratis' : formatEUR(totals.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#141413] pt-2 border-t border-[#E5E5E0]">
                <span>Total (IVA inc.)</span>
                <span className="tabular-nums">{formatEUR(totals.total)}</span>
              </div>
            </div>

            {/* Completa tu compra - Related products */}
            {relatedProducts.length > 0 && (
              <div className="pt-4 border-t border-[#E5E5E0] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#876E3A]">
                    <span className="text-gold-text">—</span> Completa tu compra
                  </h3>
                  <span className="text-[10px] text-[#5A5A56]">{relatedProducts.length} sugeridos</span>
                </div>
                <div className="space-y-3">
                  {relatedProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => onAddToCart(product, 1)}
                      className="w-full text-left p-3 bg-white border border-[#E5E5E0] hover:border-[#A6894E]/50 hover:bg-[#F6F6F4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      <div className="flex items-center gap-3">
                        <LazyImage
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-14 h-10 shrink-0 rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#141413] truncate">{product.name}</p>
                          <p className="text-xs text-[#5A5A56] truncate">{product.shortDescription}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="font-semibold text-[#141413] tabular-nums">{formatEUR(product.price)}</span>
                            {product.previousPrice && product.previousPrice > product.price && (
                              <span className="text-xs text-[#5A5A56] line-through">{formatEUR(product.previousPrice)}</span>
                            )}
                            {(product.rating !== undefined && product.reviewCount !== undefined) && (
                              <span className="text-[10px] text-gold-text flex items-center gap-0.5" aria-label={`${product.rating} de 5 estrellas`}>
                                <Star className="w-3 h-3 fill-current" />
                                {product.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#876E3A]">Añadir</span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-[#5A5A56] text-center">
                  Se añadirán a tu pedido actual antes de finalizar la compra
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Etapa 2: Dirección de entrega */}
      {step === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ck-country" className="block text-xs font-medium text-[#141413] mb-1.5">País *</label>
                <select
                  id="ck-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] bg-white text-sm"
                >
                  <option value="España">España</option>
                  <option value="Portugal">Portugal</option>
                </select>
              </div>
              <div>
                <label htmlFor="ck-province" className="block text-xs font-medium text-[#141413] mb-1.5">Provincia *</label>
                <select
                  id="ck-province"
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] bg-white text-sm"
                >
                  {SPANISH_PROVINCES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="ck-city" className="block text-xs font-medium text-[#141413] mb-1.5">Ciudad *</label>
                <input
                  id="ck-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus-visible:outline-none focus-visible:border-[#141413]"
                />
              </div>
              <div>
                <label htmlFor="ck-cp" className="block text-xs font-medium text-[#141413] mb-1.5">Código postal *</label>
                <input
                  id="ck-cp"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="28001"
                  className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm font-mono focus:outline-none focus:border-[#141413]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ck-address" className="block text-xs font-medium text-[#141413] mb-1.5">Dirección completa *</label>
              <input
                id="ck-address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Calle, número, piso y puerta"
                className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus-visible:outline-none focus-visible:border-[#141413]"
              />
            </div>

            <div>
              <label htmlFor="ck-notes" className="block text-xs font-medium text-[#141413] mb-1.5">Información adicional (opcional)</label>
              <textarea
                id="ck-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Horario preferente, portal o indicaciones para el transportista"
                className="w-full px-3.5 py-2.5 border border-[#E5E5E0] text-sm focus-visible:outline-none focus-visible:border-[#141413]"
              />
            </div>

            <div className="pt-4 flex items-center gap-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-3 border border-[#E5E5E0] text-xs font-medium text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={() => validateStep2() && setStep(3)}
                className="px-7 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
              >
                Continuar al resumen
              </button>
            </div>
          </div>

          <aside className="lg:col-span-5 sticky top-24 lg:top-32 bg-[#F6F6F4] p-6 border border-[#E5E5E0] space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <h2 className="text-sm font-semibold text-[#141413]">Tu pedido ({totals.itemCount})</h2>
            <ul className="divide-y divide-[#E5E5E0] text-xs max-h-56 overflow-y-auto">
              {items.map((item) => (
                <li key={item.productId} className="py-2.5 flex justify-between gap-3">
                  <span className="truncate">{item.name} × {item.quantity}</span>
                  <span className="tabular-nums font-medium shrink-0">{formatEUR(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 text-xs pt-2 border-t border-[#E5E5E0]">
              <div className="flex justify-between text-[#5A5A56]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatEUR(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#876E3A]">
                  <span>Descuento ({appliedPromo?.code})</span>
                  <span className="tabular-nums">-{formatEUR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A5A56]">
                <span>Envío</span>
                <span className="tabular-nums">{totals.shippingFee === 0 ? 'Gratis' : formatEUR(totals.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#141413] pt-2 border-t border-[#E5E5E0]">
                <span>Total (IVA inc.)</span>
                <span className="tabular-nums">{formatEUR(totals.total)}</span>
              </div>
            </div>

            {/* Completa tu compra - Related products */}
            {relatedProducts.length > 0 && (
              <div className="pt-4 border-t border-[#E5E5E0] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#876E3A]">
                    <span className="text-gold-text">—</span> Completa tu compra
                  </h3>
                  <span className="text-[10px] text-[#5A5A56]">{relatedProducts.length} sugeridos</span>
                </div>
                <div className="space-y-3">
                  {relatedProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => onAddToCart(product, 1)}
                      className="w-full text-left p-3 bg-white border border-[#E5E5E0] hover:border-[#A6894E]/50 hover:bg-[#F6F6F4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      <div className="flex items-center gap-3">
                        <LazyImage
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-14 h-10 shrink-0 rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#141413] truncate">{product.name}</p>
                          <p className="text-xs text-[#5A5A56] truncate">{product.shortDescription}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="font-semibold text-[#141413] tabular-nums">{formatEUR(product.price)}</span>
                            {product.previousPrice && product.previousPrice > product.price && (
                              <span className="text-xs text-[#5A5A56] line-through">{formatEUR(product.previousPrice)}</span>
                            )}
                            {(product.rating !== undefined && product.reviewCount !== undefined) && (
                              <span className="text-[10px] text-gold-text flex items-center gap-0.5" aria-label={`${product.rating} de 5 estrellas`}>
                                <Star className="w-3 h-3 fill-current" />
                                {product.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#876E3A]">Añadir</span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-[#5A5A56] text-center">
                  Se añadirán a tu pedido actual antes de finalizar la compra
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Etapa 3: Resumen del pedido */}
      {step === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
            {items.map((item) => (
              <div key={item.productId} className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <LazyImage src={item.imageUrl} alt={item.name} className="w-16 h-12 shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-[#141413]">{item.name}</p>
                    <p className="text-xs text-[#5A5A56] tabular-nums">
                      {item.quantity} × {formatEUR(item.price)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatEUR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-5 sticky top-24 lg:top-32 bg-[#F6F6F4] p-6 border border-[#E5E5E0] space-y-4 max-h-[calc(100vh-8rem)] overflow-y-auto">
            <h2 className="text-sm font-semibold text-[#141413]">Importes del pedido</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#5A5A56]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatEUR(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#876E3A]">
                  <span>Descuento ({appliedPromo?.code})</span>
                  <span className="tabular-nums">-{formatEUR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5A5A56]">
                <span>Envío</span>
                <span className="tabular-nums">{totals.shippingFee === 0 ? 'Gratis' : formatEUR(totals.shippingFee)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#141413] pt-3 border-t border-[#E5E5E0]">
                <span>Total final</span>
                <span className="tabular-nums">{formatEUR(totals.total)}</span>
              </div>
              <p className="text-[11px] text-[#5A5A56]">IVA ({settings.vatRate}%) incluido: {formatEUR(totals.vatIncluded)}</p>
            </div>
            <div className="text-xs text-[#5A5A56] pt-3 border-t border-[#E5E5E0] space-y-1">
              <p><strong className="text-[#141413]">Entrega:</strong> {address}, {postalCode} {city} ({province})</p>
              <p><strong className="text-[#141413]">Contacto:</strong> {fullName} · {phone}</p>
            </div>

            {/* Completa tu compra - Related products */}
            {relatedProducts.length > 0 && (
              <div className="pt-4 border-t border-[#E5E5E0] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#876E3A]">
                    <span className="text-gold-text">—</span> Completa tu compra
                  </h3>
                  <span className="text-[10px] text-[#5A5A56]">{relatedProducts.length} sugeridos</span>
                </div>
                <div className="space-y-3">
                  {relatedProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => onAddToCart(product, 1)}
                      className="w-full text-left p-3 bg-white border border-[#E5E5E0] hover:border-[#A6894E]/50 hover:bg-[#F6F6F4] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      <div className="flex items-center gap-3">
                        <LazyImage
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-14 h-10 shrink-0 rounded"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#141413] truncate">{product.name}</p>
                          <p className="text-xs text-[#5A5A56] truncate">{product.shortDescription}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="font-semibold text-[#141413] tabular-nums">{formatEUR(product.price)}</span>
                            {product.previousPrice && product.previousPrice > product.price && (
                              <span className="text-xs text-[#5A5A56] line-through">{formatEUR(product.previousPrice)}</span>
                            )}
                            {(product.rating !== undefined && product.reviewCount !== undefined) && (
                              <span className="text-[10px] text-gold-text flex items-center gap-0.5" aria-label={`${product.rating} de 5 estrellas`}>
                                <Star className="w-3 h-3 fill-current" />
                                {product.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-medium text-[#876E3A]">Añadir</span>
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-[#5A5A56] text-center">
                  Se añadirán a tu pedido actual antes de finalizar la compra
                </p>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-3 border border-[#E5E5E0] bg-white text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="flex-1 py-3 bg-[#141413] text-white text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
              >
                Continuar al pago
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Etapa 4: Método de pago (Transferencia bancaria manual) */}
      {step === 4 && (
        <div className="max-w-2xl space-y-6">
          <div className="p-6 border border-[#141413] bg-[#F6F6F4] space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-[#141413]">Transferencia bancaria manual</h2>
              <span className="text-xs text-[#876E3A] font-medium">Sin comisiones</span>
            </div>
            <p className="text-xs text-[#5A5A56] leading-relaxed">
              Al confirmar el pedido se generará un código único que deberás indicar en el concepto de tu transferencia bancaria. No procesamos cargos automáticos ni pasarelas externas. Tu pedido se preparará una vez verificado el abono real en nuestra cuenta.
            </p>
            {!bankSettings && (
              <p className="text-xs text-[#876E3A] border border-[#A6894E]/40 bg-white p-3">
                Nota: Los datos bancarios aún no están configurados desde el panel administrativo. Puedes crear igualmente el pedido y el equipo te confirmará el IBAN en el teléfono {settings.supportPhone}.
              </p>
            )}
          </div>

          <div className="flex items-center justify-between border-y border-[#E5E5E0] py-4">
            <span className="text-sm text-[#5A5A56]">Total exacto a transferir (IVA inc.)</span>
            <span className="text-xl font-semibold text-[#141413] tabular-nums">{formatEUR(totals.total)}</span>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-5 py-3 border border-[#E5E5E0] text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
            >
              Volver
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={handleCreateOrder}
              className="px-7 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
            >
              {creating ? 'Generando pedido...' : 'Confirmar pedido y ver datos bancarios'}
            </button>
          </div>
        </div>
      )}

      {/* Etapa 5: Instrucciones de transferencia + Formulario de justificante */}
      {step === 5 && createdOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 space-y-5">
            <div className="p-6 bg-[#F6F6F4] border border-[#E5E5E0] space-y-4">
              <div>
                <p className="text-xs text-[#876E3A]">Pedido creado · Pendiente de pago</p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="font-mono text-2xl font-semibold text-[#141413]">
                    {createdOrder.orderCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue('code', createdOrder.orderCode)}
                    aria-label="Copiar código de pedido"
                    className="p-1.5 text-[#5A5A56] hover:text-[#141413] cursor-pointer btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                  >
                    {copiedKey === 'code' ? <Check className="w-4 h-4 text-[#876E3A]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {bankSettings ? (
                <dl className="divide-y divide-[#E5E5E0] text-xs">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#5A5A56]">Titular de la cuenta</dt>
                    <dd className="font-medium text-[#141413] text-right">{bankSettings.accountHolder}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#5A5A56]">Entidad bancaria</dt>
                    <dd className="font-medium text-[#141413] text-right">{bankSettings.bankName}</dd>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-[#5A5A56]">IBAN</dt>
                    <dd className="flex items-center gap-2 font-mono font-medium text-[#141413]">
                      <span>{bankSettings.iban}</span>
                      <button
                        type="button"
                        onClick={() => copyValue('iban', bankSettings.iban)}
                        aria-label="Copiar IBAN"
                        className="text-[#5A5A56] hover:text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                      >
                        {copiedKey === 'iban' ? <Check className="w-3.5 h-3.5 text-[#876E3A]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#5A5A56]">Concepto obligatorio</dt>
                    <dd className="font-mono font-semibold text-[#141413]">
                      {bankSettings.conceptPrefix ? `${bankSettings.conceptPrefix} ` : ''}
                      {createdOrder.orderCode}
                    </dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#5A5A56]">Importe exacto</dt>
                    <dd className="font-semibold text-[#141413] tabular-nums">{formatEUR(createdOrder.total)}</dd>
                  </div>
                </dl>
              ) : (
                <div className="p-4 bg-white border border-[#A6894E]/40 text-xs text-[#5A5A56] leading-relaxed">
                  Los datos bancarios aún deben ser configurados desde el panel administrativo (Configuración bancaria). Para recibirlos de inmediato contacta en <strong className="font-mono text-[#141413]">{settings.supportPhone}</strong> indicando el pedido <strong className="font-mono text-[#141413]">{createdOrder.orderCode}</strong>.
                </div>
              )}

              {bankSettings?.instructions && (
                <p className="text-xs text-[#5A5A56] leading-relaxed pt-2 border-t border-[#E5E5E0]">
                  {bankSettings.instructions}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <form onSubmit={handleSubmitReceipt} className="space-y-4 border border-[#E5E5E0] p-6 bg-white">
              <h2 className="text-base font-semibold text-[#141413]">Subir justificante de pago</h2>
              <p className="text-xs text-[#5A5A56]">
                Formatos admitidos: JPG, JPEG, PNG o PDF (máximo {settings.maxReceiptSizeMb} MB). El envío del archivo no confirma automáticamente el pago.
              </p>

              <div>
                <label htmlFor="rcp-file" className="block text-xs font-medium text-[#141413] mb-1.5">
                  Archivo del justificante *
                </label>
                <label
                  htmlFor="rcp-file"
                  className="flex items-center gap-3 px-4 py-3 border border-dashed border-[#A6894E] bg-[#F6F6F4] text-xs text-[#141413] cursor-pointer hover:bg-[#ECECE8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  <Upload className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
                  <span className="truncate">
                    {receiptFile ? `${receiptFile.name} (${(receiptFile.size / 1024).toFixed(0)} KB)` : 'Seleccionar foto, captura o documento PDF'}
                  </span>
                </label>
                <input
                  id="rcp-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="rcp-date" className="block text-xs font-medium text-[#141413] mb-1.5">Fecha del pago *</label>
                  <input
                    id="rcp-date"
                    type="date"
                    value={transferDate}
                    onChange={(e) => setTransferDate(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E5E0] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="rcp-amount" className="block text-xs font-medium text-[#141413] mb-1.5">Importe transferido (€) *</label>
                  <input
                    id="rcp-amount"
                    type="number"
                    step="0.01"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E5E5E0] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rcp-sender" className="block text-xs font-medium text-[#141413] mb-1.5">Nombre del titular de origen (opcional)</label>
                <input
                  id="rcp-sender"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] text-sm"
                />
              </div>

              <div>
                <label htmlFor="rcp-ref" className="block text-xs font-medium text-[#141413] mb-1.5">Referencia de la transferencia *</label>
                <input
                  id="rcp-ref"
                  type="text"
                  value={transferReference}
                  onChange={(e) => setTransferReference(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E5E5E0] text-sm font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={uploadingReceipt}
                className="w-full py-3.5 bg-[#141413] text-white text-xs font-semibold tracking-wide hover:bg-[#2a2a27] disabled:opacity-60 cursor-pointer btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
              >
                {uploadingReceipt ? 'ENVIANDO JUSTIFICANTE...' : 'ENVIAR JUSTIFICANTE Y CONFIRMAR PEDIDO'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Etapa 6: Confirmación tras subir justificante */}
      {step === 6 && createdOrder && (
        <div className="max-w-xl mx-auto text-center border border-[#E5E5E0] bg-[#F6F6F4] p-10 space-y-5">
          <p className="text-xs text-[#876E3A] tracking-[0.14em]">Estado: Justificante recibido</p>
          <p className="font-mono text-2xl font-semibold text-[#141413]">{createdOrder.orderCode}</p>
          <p className="text-sm text-[#141413] leading-relaxed">
            «Hemos recibido tu justificante. Tu pedido está pendiente de verificación bancaria. Te notificaremos cuando el pago haya sido confirmado».
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-3">
            <button
              type="button"
              onClick={() => onGoTracking(createdOrder.orderCode)}
              className="px-6 py-3 bg-[#141413] text-white text-xs font-medium cursor-pointer btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Seguimiento del pedido
            </button>
            <button
              type="button"
              onClick={onBackToCatalog}
              className="px-6 py-3 border border-[#E5E5E0] bg-white text-xs font-medium text-[#141413] cursor-pointer btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
            >
              Volver a la tienda
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
