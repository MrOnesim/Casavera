import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck, ChevronDown, Calendar, Package, Weight, Leaf, Shield, Box, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AVAILABILITY_LABELS, computeAvailability, formatEUR } from '../lib/commerce';
import { fetchApprovedReviews } from '../lib/storeService';
import type { Category, Product, ReviewRecord } from '../types';
import { ProductCard } from './ProductCard';
import { ImageZoom } from './ImageZoom';
import { Breadcrumbs, buildProductBreadcrumbs } from './Breadcrumbs';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';
import { SEOHead } from './SEOHead';
import { ReviewList } from './ReviewList';
import { LazyImage } from './LazyImage';

interface ProductDetailViewProps {
  product: Product;
  allProducts: Product[];
  categories: Category[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailView({
  product,
  allProducts,
  categories,
  onBack,
  onSelectProduct,
  onAddToCart,
}: ProductDetailViewProps) {
  const [qty, setQty] = useState(1);
  const [mainImage, setMainImage] = useState(product.imageUrl);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Estimated delivery date (next business day + 1-2 days for preparation)
  const estimatedDelivery = useMemo(() => {
    const now = new Date();
    const prepDays = product.stock > 10 ? 1 : 2; // More stock = faster prep
    const deliveryDays = 2; // Standard shipping
    const totalDays = prepDays + deliveryDays;
    const deliveryDate = new Date(now);
    deliveryDate.setDate(now.getDate() + totalDays);
    // Skip weekends
    if (deliveryDate.getDay() === 0) deliveryDate.setDate(deliveryDate.getDate() + 1); // Sunday -> Monday
    if (deliveryDate.getDay() === 6) deliveryDate.setDate(deliveryDate.getDate() + 2); // Saturday -> Monday
    return deliveryDate.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }, [product.stock]);

  const faqs = useMemo(() => [
    {
      q: '¿Cuánto tarda en llegar mi pedido?',
      a: `Los pedidos se preparan en ${product.stock > 10 ? '1 día laborable' : '2 días laborables'} tras la confirmación del pago. El envío a península y Baleares tarda 24-48h adicionales. Entrega estimada: <strong>${estimatedDelivery}</strong>.`,
    },
    {
      q: '¿Qué garantía tiene este producto?',
      a: 'Todos los electrodomésticos y artículos vendidos por CASAVERA cuentan con la garantía legal de conformidad de <strong>3 años</strong> vigente en España para consumidores particulares, con el soporte directo de nuestro equipo.',
    },
    {
      q: '¿Puedo devolver el producto si no me convence?',
      a: 'Sí, dispones de <strong>14 días naturales</strong> desde la recepción para solicitar la devolución. El producto debe estar en perfecto estado, con su embalaje original y todos sus accesorios. Los reembolsos aprobados se gestionan por transferencia bancaria.',
    },
    {
      q: '¿Cómo funciona el pago por transferencia bancaria?',
      a: 'Al confirmar el pedido se genera un código único (CV-XXXX-XXXX) que debes indicar en el concepto de tu transferencia. No procesamos cargos automáticos ni pasarelas externas. Tu pedido se preparará una vez verificado el abono real en nuestra cuenta.',
    },
    {
      q: '¿El precio incluye IVA?',
      a: 'Sí, <strong>todos los precios incluyen el 21% de IVA</strong> aplicable en España. No hay sorpresas en el carrito ni en el resumen del pedido.',
    },
  ], [product.stock, estimatedDelivery]);

  const category = categories.find((c) => c.id === product.categoryId);
  const related = allProducts
    .filter((p) => p.published && p.id !== product.id && (product.relatedIds?.includes(p.id) || p.categoryId === product.categoryId))
    .slice(0, 3);

  useEffect(() => {
    setQty(1);
    setMainImage(product.imageUrl);
    fetchApprovedReviews(product.id)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [product.id, product.imageUrl]);

  const galleryImages = useMemo(() => {
    const extra = (product.gallery || []).filter((g) => g && g !== product.imageUrl);
    return [product.imageUrl, ...extra].filter(Boolean);
  }, [product.imageUrl, product.gallery]);

  // Build breadcrumbs for structured data
  const breadcrumbItems = buildProductBreadcrumbs(product, categories).map(item => ({
    name: item.label,
    url: `https://casavera.es${item.href || ''}`,
  }));

  const orgData = {
    name: 'CASAVERA',
    url: 'https://casavera.es',
    logo: 'https://casavera.es/logo.png',
    telephone: DEFAULT_GENERAL_SETTINGS.supportPhone,
    email: DEFAULT_GENERAL_SETTINGS.supportEmail,
    address: {
      streetAddress: DEFAULT_GENERAL_SETTINGS.companyAddress,
      addressLocality: 'Madrid',
      addressRegion: 'Madrid',
      postalCode: '28001',
      addressCountry: 'ES',
    },
  };

  return (
    <main className="max-w-[1280px] mx-auto px-5 md:px-10 py-8 md:py-12">
      <SEOHead
        title={`${product.name} | CASAVERA`}
        description={product.shortDescription || product.longDescription || `Compra ${product.name} al mejor precio en CASAVERA. Envío en España y pago por transferencia bancaria verificada.`}
        canonical={`https://casavera.es/producto/${product.id}`}
        ogImage={product.imageUrl}
        ogType="product"
        product={{
          name: product.name,
          sku: product.sku,
          price: product.price,
          imageUrl: product.imageUrl,
          shortDescription: product.shortDescription,
          longDescription: product.longDescription,
          brand: product.brand,
          model: product.model,
          availability: product.availability,
          rating: product.rating,
          reviewCount: product.reviewCount,
          dimensions: product.dimensions,
          weightKg: product.weightKg,
          energyClass: product.energyClass,
          warrantyYears: product.warrantyYears,
          materials: product.materials,
          specs: product.specs,
        }}
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={{
          target: 'https://casavera.es/catalogo?q={search_term_string}',
          queryInput: 'required name=search_term_string',
        }}
      />
      <Breadcrumbs items={buildProductBreadcrumbs(product, categories)} />
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs text-[#5A5A56] hover:text-[#141413] mb-8 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Volver al catálogo</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-[#F6F6F4] aspect-[4/3] overflow-hidden">
            <ImageZoom src={mainImage} alt={product.name} />
          </div>
          {galleryImages.length > 1 && (
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: `repeat(${Math.min(galleryImages.length, 4)}, minmax(0, 1fr))` }}
              role="group"
              aria-label="Galería de imágenes del producto"
            >
              {galleryImages.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => setMainImage(img)}
                  aria-label={`Ver imagen ${idx + 1} de ${product.name}`}
                  aria-current={mainImage === img}
                  className={`aspect-[4/3] overflow-hidden bg-[#F6F6F4] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${
                    mainImage === img ? 'border-[#141413]' : 'border-transparent hover:border-[#E5E5E0]'
                  }`}
                >
                  <LazyImage
                    src={img}
                    alt={`${product.name} — vista ${idx + 1}`}
                    className="w-full h-full"
                    priority={idx === 0}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#5A5A56] mb-2">
              <span>{category?.name || 'CASAVERA'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{product.sku}</span>
            </div>
            <h1 className="font-serif-display text-[clamp(2.1rem,4vw,3.1rem)] font-medium leading-[1.05] text-[#141413]">
              {product.name}
            </h1>
            {(product.brand || product.model) && (
              <p className="mt-1.5 text-xs text-[#5A5A56]">
                {product.brand} {product.model ? `· Modelo ${product.model}` : ''}
              </p>
            )}
          </div>

          {(() => {
            const availability = computeAvailability(product.stock);
            const isLowStock = availability === 'pocas_unidades';
            const isOutOfStock = availability === 'agotado';

            return (
              <div className="border-y border-[#E5E5E0] py-5">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl font-semibold text-[#141413] tabular-nums">
                    {formatEUR(product.price)}
                  </span>
                  {product.previousPrice && product.previousPrice > product.price && (
                    <span className="text-sm text-[#5A5A56] line-through tabular-nums">
                      {formatEUR(product.previousPrice)}
                    </span>
                  )}
                  {/* Visual Stock Badge */}
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-[0.1em] ml-auto ${
                    isOutOfStock ? 'bg-[#B91C1C]/10 text-[#B91C1C]' :
                    isLowStock ? 'bg-[#D97706]/10 text-[#D97706]' :
                    'bg-[#16A34A]/10 text-[#16A34A]'
                  }`}>
                    {isOutOfStock && <AlertCircle className="w-3 h-3" aria-hidden="true" />}
                    {isLowStock && <Package className="w-3 h-3" aria-hidden="true" />}
                    {!isOutOfStock && !isLowStock && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                    {AVAILABILITY_LABELS[availability]}
                    {isLowStock && ` (${product.stock})`}
                  </span>
                </div>
                <p className="text-xs text-[#5A5A56] mt-1">
                  IVA incluido · {AVAILABILITY_LABELS[availability]} ({product.stock} uds. disponibles)
                </p>
              </div>
            );
          })()}

          <p className="text-sm text-[#5A5A56] leading-relaxed">
            {product.longDescription || product.shortDescription}
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center border border-[#E5E5E0]">
              <button
                type="button"
                aria-label="Reducir cantidad"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-[#141413] hover:bg-[#F6F6F4] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded btn-interactive"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">{qty}</span>
              <button
                type="button"
                aria-label="Aumentar cantidad"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-3 text-[#141413] hover:bg-[#F6F6F4] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] rounded btn-interactive"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onAddToCart(product, qty)}
              className="flex-1 py-3.5 px-6 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] disabled:bg-[#E5E5E0] disabled:text-[#5A5A56] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] btn-interactive"
            >
              {product.stock <= 0 ? 'Sin stock disponible' : 'Añadir al carrito'}
            </button>
          </div>

          {/* Trust reassurance */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[#E5E5E0] py-3.5 text-[11px] font-medium text-[#5A5A56]">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5 text-[#876E3A]" aria-hidden="true" />
              Envío asegurado en España
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#876E3A]" aria-hidden="true" />
              Garantía legal · 3 años
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5 text-[#876E3A]" aria-hidden="true" />
              Devolución en 14 días
            </span>
          </div>

          {/* Estimated delivery */}
          <div className="pt-3 border-t border-[#E5E5E0]">
            <div className="flex items-center gap-2 text-sm text-[#141413]">
              <Calendar className="w-4 h-4 text-[#876E3A]" aria-hidden="true" />
              <span className="font-medium">Pídelo hoy y recíbelo el</span>
              <span className="font-semibold text-gold-text">{estimatedDelivery}</span>
              <span className="text-xs text-[#5A5A56]">(península y Baleares)</span>
            </div>
            <p className="text-xs text-[#5A5A56] mt-1">
              Preparación: {product.stock > 10 ? '1 día' : '2 días'} + envío 24-48h tras confirmar pago
            </p>
          </div>

          {/* Technical specifications - Accordion */}
          <div className="pt-4">
            <details className="group border border-[#E5E5E0] rounded-lg overflow-hidden" open>
              <summary className="flex items-center justify-between p-4 bg-[#FAFAF9] cursor-pointer list-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-[#876E3A]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-[#141413]">Ficha técnica completa</h2>
                </div>
                <ChevronDown
                  className="w-5 h-5 text-[#876E3A] shrink-0 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="p-4 space-y-3 animate-fade-in">
                {/* General specs from product.specs */}
                {product.specs && product.specs.length > 0 && (
                  <div>
                    <h3 className="text-xs font-medium text-[#5A5A56] uppercase tracking-[0.1em] mb-2">Especificaciones principales</h3>
                    <dl className="divide-y divide-[#F1F1EE] text-sm">
                      {product.specs.map((spec) => (
                        <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                          <dt className="text-[#5A5A56]">{spec.label}</dt>
                          <dd className="text-[#141413] font-medium text-right">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* Dimensions, Weight, Energy Class, Warranty, Materials */}
                <div className="divide-y divide-[#F1F1EE]">
                  {product.dimensions && (
                    <div className="py-2.5 flex items-center gap-4">
                      <dt className="flex items-center gap-2 text-[#5A5A56] w-1/3">
                        <Package className="w-4 h-4" aria-hidden="true" />
                        Dimensiones
                      </dt>
                      <dd className="text-[#141413] font-medium text-right flex-1">{product.dimensions}</dd>
                    </div>
                  )}
                  {product.weightKg !== undefined && (
                    <div className="py-2.5 flex items-center gap-4">
                      <dt className="flex items-center gap-2 text-[#5A5A56] w-1/3">
                        <Weight className="w-4 h-4" aria-hidden="true" />
                        Peso
                      </dt>
                      <dd className="text-[#141413] font-medium text-right flex-1 tabular-nums">{product.weightKg} kg</dd>
                    </div>
                  )}
                  {product.energyClass && (
                    <div className="py-2.5 flex items-center gap-4">
                      <dt className="flex items-center gap-2 text-[#5A5A56] w-1/3">
                        <Leaf className="w-4 h-4" aria-hidden="true" />
                        Clase energética
                      </dt>
                      <dd className="text-[#141413] font-medium text-right flex-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#F6F6F4] rounded text-xs font-mono">
                          {product.energyClass}
                        </span>
                      </dd>
                    </div>
                  )}
                  {product.warrantyYears !== undefined && (
                    <div className="py-2.5 flex items-center gap-4">
                      <dt className="flex items-center gap-2 text-[#5A5A56] w-1/3">
                        <Shield className="w-4 h-4" aria-hidden="true" />
                        Garantía
                      </dt>
                      <dd className="text-[#141413] font-medium text-right flex-1">{product.warrantyYears} años (legal España)</dd>
                    </div>
                  )}
                  {product.materials && (
                    <div className="py-2.5 flex items-center gap-4">
                      <dt className="flex items-center gap-2 text-[#5A5A56] w-1/3">
                        <Box className="w-4 h-4" aria-hidden="true" />
                        Materiales
                      </dt>
                      <dd className="text-[#141413] font-medium text-right flex-1 text-left">{product.materials}</dd>
                    </div>
                  )}
                </div>
              </div>
            </details>
          </div>

          <p className="text-xs text-[#5A5A56] leading-relaxed">
            Pago mediante transferencia bancaria verificada. Sin cargos de pasarela externa. Envío asegurado en España.
          </p>
        </div>
      </div>

      {/* Reviews section */}
      <ReviewList reviews={reviews} productId={product.id} />

      {/* FAQ Accordion */}
      <section className="mt-16 pt-12 border-t border-[#E5E5E0]">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Preguntas frecuentes
        </p>
        <h2 className="font-serif-display text-[clamp(1.7rem,3vw,2.3rem)] font-medium leading-[1.05] text-[#141413] mb-8">Resolvemos tus <em className="italic text-[#876E3A]">dudas</em></h2>
        <div className="divide-y divide-[#E5E5E0] max-w-2xl">
          {faqs.map((faq, idx) => (
            <details
              key={idx}
              className="group"
              open={openFaqIndex === idx}
              onToggle={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
            >
              <summary className="flex items-center justify-between py-4 cursor-pointer list-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
                <h3 className="text-base font-medium text-[#141413] pr-8">{faq.q}</h3>
                <ChevronDown
                  className="w-5 h-5 text-[#876E3A] shrink-0 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="pb-4 text-sm text-[#5A5A56] leading-relaxed animate-fade-in">
                <p dangerouslySetInnerHTML={{ __html: faq.a }} />
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E5E5E0]">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
            <span className="text-gold-text">—</span> Seguir explorando
          </p>
          <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413] mb-8">Productos <em className="italic text-[#876E3A]">relacionados</em></h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                onSelect={onSelectProduct}
                onAddToCart={(p) => onAddToCart(p, 1)}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
