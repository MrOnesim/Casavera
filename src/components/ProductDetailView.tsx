import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { AVAILABILITY_LABELS, formatEUR } from '../lib/commerce';
import { fetchApprovedReviews, submitReview } from '../lib/storeService';
import type { Category, Product, ReviewRecord } from '../types';
import { ProductCard } from './ProductCard';
import { ImageZoom } from './ImageZoom';
import { Breadcrumbs, buildProductBreadcrumbs } from './Breadcrumbs';
import { SEOHead } from './SEOHead';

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
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const category = categories.find((c) => c.id === product.categoryId);
  const related = allProducts
    .filter((p) => p.published && p.id !== product.id && (product.relatedIds?.includes(p.id) || p.categoryId === product.categoryId))
    .slice(0, 3);

  useEffect(() => {
    setQty(1);
    setMainImage(product.imageUrl);
    setReviewSubmitted(false);
    setReviewError('');
    fetchApprovedReviews(product.id)
      .then(setReviews)
      .catch(() => setReviews([]));
  }, [product.id, product.imageUrl]);

  // Structured data (SEO): Product JSON-LD injected for crawlers.
  useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: product.imageUrl,
      description: product.shortDescription || product.longDescription || '',
      sku: product.sku,
      ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
      offers: {
        '@type': 'Offer',
        priceCurrency: 'EUR',
        price: product.price.toFixed(2),
        availability:
          product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    };
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(data);
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, [product]);

  const galleryImages = useMemo(() => {
    const extra = (product.gallery || []).filter((g) => g && g !== product.imageUrl);
    return [product.imageUrl, ...extra].filter(Boolean);
  }, [product.imageUrl, product.gallery]);

  const handleReview = async (e: FormEvent) => {
    e.preventDefault();
    setReviewError('');
    if (authorName.trim().length < 2 || comment.trim().length < 4) {
      setReviewError('Completa tu nombre y tu opinión (mínimo 4 caracteres).');
      return;
    }
    try {
      await submitReview({ productId: product.id, authorName, rating, comment });
      setReviewSubmitted(true);
      setAuthorName('');
      setComment('');
      setRating(5);
    } catch {
      setReviewError('No se pudo enviar la reseña en este momento.');
    }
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
          brand: product.brand,
          availability: product.availability,
        }}
      />
      <Breadcrumbs items={buildProductBreadcrumbs(product, categories)} />
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs text-[#5A5A56] hover:text-[#141413] mb-8 cursor-pointer"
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
                  className={`aspect-[4/3] overflow-hidden bg-[#F6F6F4] border transition-colors cursor-pointer ${
                    mainImage === img ? 'border-[#141413]' : 'border-transparent hover:border-[#E5E5E0]'
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} — vista ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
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

          <div className="border-y border-[#E5E5E0] py-5">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-[#141413] tabular-nums">
                {formatEUR(product.price)}
              </span>
              {product.previousPrice && product.previousPrice > product.price && (
                <span className="text-sm text-[#5A5A56] line-through tabular-nums">
                  {formatEUR(product.previousPrice)}
                </span>
              )}
            </div>
            <p className="text-xs text-[#5A5A56] mt-1">
              IVA incluido · {AVAILABILITY_LABELS[product.availability]} ({product.stock} uds. disponibles)
            </p>
          </div>

          <p className="text-sm text-[#5A5A56] leading-relaxed">
            {product.longDescription || product.shortDescription}
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center border border-[#E5E5E0]">
              <button
                type="button"
                aria-label="Reducir cantidad"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 text-[#141413] hover:bg-[#F6F6F4] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm font-medium tabular-nums">{qty}</span>
              <button
                type="button"
                aria-label="Aumentar cantidad"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                className="p-3 text-[#141413] hover:bg-[#F6F6F4] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onAddToCart(product, qty)}
              className="flex-1 py-3.5 px-6 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] disabled:bg-[#E5E5E0] disabled:text-[#5A5A56] transition-colors cursor-pointer"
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

          {/* Technical specifications */}
          <div className="pt-4 space-y-3">
            <h2 className="text-sm font-semibold text-[#141413]">Características técnicas</h2>
            <dl className="divide-y divide-[#F1F1EE] border-t border-b border-[#E5E5E0] text-xs">
              {product.specs?.map((spec) => (
                <div key={spec.label} className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A5A56]">{spec.label}</dt>
                  <dd className="text-[#141413] font-medium text-right">{spec.value}</dd>
                </div>
              ))}
              {product.dimensions && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A5A56]">Dimensiones</dt>
                  <dd className="text-[#141413] font-medium text-right">{product.dimensions}</dd>
                </div>
              )}
              {product.weightKg !== undefined && (
                <div className="py-2.5 flex justify-between gap-4">
                  <dt className="text-[#5A5A56]">Peso</dt>
                  <dd className="text-[#141413] font-medium text-right tabular-nums">{product.weightKg} kg</dd>
                </div>
              )}
            </dl>
          </div>

          <p className="text-xs text-[#5A5A56] leading-relaxed">
            Pago mediante transferencia bancaria verificada. Sin cargos de pasarela externa. Envío asegurado en España.
          </p>
        </div>
      </div>

      {/* Reviews section */}
      <section className="mt-16 pt-12 border-t border-[#E5E5E0] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-serif-display text-[clamp(1.7rem,3vw,2.3rem)] font-medium text-[#141413]">Opiniones <em className="italic text-[#876E3A]">verificadas</em></h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#5A5A56]">Aún no hay reseñas publicadas para este producto.</p>
          ) : (
            <div className="divide-y divide-[#E5E5E0]">
              {reviews.map((rev) => (
                <div key={rev.id} className="py-4">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-semibold text-[#141413]">{rev.authorName}</span>
                    <div className="flex items-center gap-0.5 text-[#A6894E]" aria-label={`${rev.rating} de 5 estrellas`}>
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-[#5A5A56] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-[#F6F6F4] p-6 border border-[#E5E5E0]">
          <h3 className="text-sm font-semibold text-[#141413] mb-3">Escribir una reseña</h3>
          {reviewSubmitted ? (
            <p className="text-xs text-[#141413] leading-relaxed">
              Gracias por tu valoración. Será revisada por nuestro equipo antes de su publicación.
            </p>
          ) : (
            <form onSubmit={handleReview} className="space-y-3">
              <div>
                <label htmlFor="rev-name" className="block text-xs text-[#5A5A56] mb-1">Tu nombre</label>
                <input
                  id="rev-name"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-sm"
                />
              </div>
              <div>
                <label htmlFor="rev-rating" className="block text-xs text-[#5A5A56] mb-1">Valoración</label>
                <select
                  id="rev-rating"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-sm"
                >
                  <option value={5}>5 estrellas</option>
                  <option value={4}>4 estrellas</option>
                  <option value={3}>3 estrellas</option>
                  <option value={2}>2 estrellas</option>
                  <option value={1}>1 estrella</option>
                </select>
              </div>
              <div>
                <label htmlFor="rev-comment" className="block text-xs text-[#5A5A56] mb-1">Comentario</label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E5E5E0] text-sm"
                />
              </div>
              {reviewError && <p className="text-xs text-[#B91C1C]" role="alert">{reviewError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 bg-[#141413] text-white text-xs font-medium cursor-pointer hover:bg-[#2a2a27]"
              >
                Enviar reseña
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16 pt-12 border-t border-[#E5E5E0]">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
            <span className="text-[#A6894E]">—</span> Seguir explorando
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
