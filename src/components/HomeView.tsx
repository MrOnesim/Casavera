import { useState, type FormEvent } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/catalog';
import { isValidEmail } from '../lib/commerce';
import { subscribeNewsletter } from '../lib/storeService';
import type { AppView, Category, GeneralSettings, Product } from '../types';
import { ProductCard } from './ProductCard';

interface HomeViewProps {
  categories: Category[];
  products: Product[];
  settings: GeneralSettings;
  onSelectCategory: (categoryId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onNavigate: (view: AppView) => void;
  onSearchSubmit: (query: string) => void;
}

export function HomeView({
  categories,
  products,
  settings,
  onSelectCategory,
  onSelectProduct,
  onAddToCart,
  onNavigate,
  onSearchSubmit,
}: HomeViewProps) {
  const [heroSearch, setHeroSearch] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterState, setNewsletterState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const featuredProducts = products.filter((p) => p.published && p.featured).slice(0, 6);
  const offerProducts = products.filter((p) => p.published && p.isOffer).slice(0, 3);
  const newArrivals = products.filter((p) => p.published && p.isNew).slice(0, 3);

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(heroSearch.trim());
  };

  const handleNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    if (!isValidEmail(newsletterEmail)) {
      setNewsletterError('Introduce un correo electrónico válido.');
      return;
    }
    if (!newsletterConsent) {
      setNewsletterError('Debes aceptar la política de privacidad.');
      return;
    }
    setNewsletterState('saving');
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterState('done');
      setNewsletterEmail('');
    } catch {
      setNewsletterState('error');
      setNewsletterError('No se pudo registrar tu suscripción. Inténtalo de nuevo.');
    }
  };

  return (
    <main>
      {/* Hero section — 2-column balanced split */}
      <section className="bg-[#F6F6F4] border-b border-[#E5E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs text-[#876E3A] tracking-[0.16em] mb-4">
                Colección {settings.campaignPeriod || 'Enero – Abril 2027'} · España
              </p>
              <h1 className="font-serif-display text-4xl sm:text-5xl lg:text-[54px] font-medium leading-[1.05] text-[#141413]">
                Electrodomésticos sobrios para un hogar en orden
              </h1>
              <p className="mt-5 text-[15px] text-[#5A5A56] leading-relaxed max-w-[44ch]">
                Treinta referencias seleccionadas de cocina, limpieza, climatización, cuidado personal y almacenamiento. Precios con IVA incluido y pago mediante transferencia bancaria verificada.
              </p>
            </div>

            <div className="space-y-4">
              <form onSubmit={handleSearch} className="flex border border-[#141413] bg-white">
                <label htmlFor="hero-search" className="sr-only">
                  Buscar productos por nombre, marca o SKU
                </label>
                <input
                  id="hero-search"
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Buscar freidora, espresso, purificador..."
                  className="flex-1 px-4 py-3 text-sm bg-transparent text-[#141413] placeholder:text-[#5A5A56]/70 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Buscar en catálogo"
                  className="px-4 py-3 text-[#141413] hover:text-[#876E3A] transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2c2c29] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Explorar catálogo ({products.filter((p) => p.published).length})</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('offers')}
                  className="text-xs font-medium text-[#141413] underline underline-offset-4 decoration-[#A6894E] hover:text-[#876E3A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Ver ofertas de temporada
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 relative overflow-hidden bg-[#ECECE8] min-h-[300px] lg:min-h-[460px]">
            <img
              src={HERO_IMAGE_URL}
              alt="Cocina luminosa equipada con cafetera espresso, freidora de aire digital y hervidor cerámico CASAVERA"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Clean horizontal 4-column advantage strip */}
        <div className="border-t border-[#E5E5E0] bg-white">
          <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
            <div>
              <p className="font-semibold text-[#141413]">Envío en España</p>
              <p className="text-[#5A5A56] mt-0.5 tabular-nums">
                Gratis desde {settings.freeShippingThreshold} €
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#141413]">Pago verificado</p>
              <p className="text-[#5A5A56] mt-0.5">Transferencia bancaria sin comisiones</p>
            </div>
            <div>
              <p className="font-semibold text-[#141413]">Garantía legal</p>
              <p className="text-[#5A5A56] mt-0.5">3 años conforme a normativa española</p>
            </div>
            <div>
              <p className="font-semibold text-[#141413]">Atención directa</p>
              <p className="text-[#5A5A56] mt-0.5 font-mono">{settings.supportPhone}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories editorial index */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-20 border-b border-[#E5E5E0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#876E3A] tracking-[0.14em] mb-2">Categorías</p>
            <h2 className="font-serif-display text-3xl md:text-4xl font-medium text-[#141413]">
              Seis familias para todo el hogar
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#876E3A] cursor-pointer self-start sm:self-auto"
          >
            Ver las 30 referencias
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
          {categories.map((cat, idx) => {
            const count = products.filter((p) => p.published && p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className="group flex items-start justify-between gap-4 py-5 border-t border-[#E5E5E0] text-left hover:border-[#141413] transition-colors cursor-pointer"
              >
                <div>
                  <span className="text-[11px] font-mono text-[#876E3A]">
                    0{idx + 1}.
                  </span>
                  <h3 className="text-[15px] font-semibold text-[#141413] mt-1 group-hover:text-[#876E3A] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5A5A56] mt-1 leading-relaxed">
                    {count} {count === 1 ? 'referencia' : 'referencias'}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#5A5A56] mt-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-[#141413]"
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-20 border-b border-[#E5E5E0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#876E3A] tracking-[0.14em] mb-2">Selección destacada</p>
            <h2 className="font-serif-display text-3xl md:text-4xl font-medium text-[#141413]">
              Imprescindibles de temporada
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#876E3A] cursor-pointer self-start sm:self-auto"
          >
            Ir al catálogo completo
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryNameById.get(product.categoryId)}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </section>

      {/* Offers & New Arrivals */}
      <section className="bg-[#F6F6F4] border-b border-[#E5E5E0]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-20 space-y-16">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs text-[#876E3A] tracking-[0.14em] mb-2">Ofertas especiales</p>
                <h2 className="font-serif-display text-3xl md:text-4xl font-medium text-[#141413]">
                  Precios reducidos hasta abril 2027
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('offers')}
                className="text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#876E3A] cursor-pointer self-start sm:self-auto"
              >
                Ver todas las ofertas
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {offerProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categoryName={categoryNameById.get(product.categoryId)}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          </div>

          {newArrivals.length > 0 && (
            <div className="pt-8 border-t border-[#E5E5E0]">
              <div className="mb-10">
                <p className="text-xs text-[#876E3A] tracking-[0.14em] mb-2">Nuevas incorporaciones</p>
                <h2 className="font-serif-display text-3xl font-medium text-[#141413]">
                  Recién llegados al catálogo
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {newArrivals.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={categoryNameById.get(product.categoryId)}
                    onSelect={onSelectProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-20">
        <div className="max-w-xl mx-auto text-center">
          <p className="text-xs text-[#876E3A] tracking-[0.14em] mb-2">Boletín CASAVERA</p>
          <h2 className="font-serif-display text-3xl md:text-4xl font-medium text-[#141413]">
            Novedades y códigos promocionales
          </h2>
          <p className="mt-3 text-sm text-[#5A5A56] leading-relaxed">
            Recibe lanzamientos del periodo {settings.campaignPeriod || 'Enero – Abril 2027'} y ventajas exclusivas directamente en tu correo.
          </p>

          {newsletterState === 'done' ? (
            <p className="mt-6 text-sm font-medium text-[#141413] border border-[#A6894E]/40 bg-[#F6F6F4] py-3 px-4">
              Gracias por suscribirte. Hemos registrado tu correo correctamente.
            </p>
          ) : (
            <form onSubmit={handleNewsletter} className="mt-6 space-y-3 text-left">
              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Correo electrónico para el boletín
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="tu@correo.es"
                  className="flex-1 px-4 py-3 border border-[#E5E5E0] text-sm text-[#141413] focus:outline-none focus:border-[#141413]"
                />
                <button
                  type="submit"
                  disabled={newsletterState === 'saving'}
                  className="px-6 py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2c2c29] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {newsletterState === 'saving' ? 'Enviando...' : 'Suscribirme'}
                </button>
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[#5A5A56] cursor-pointer">
                <input
                  type="checkbox"
                  checked={newsletterConsent}
                  onChange={(e) => setNewsletterConsent(e.target.checked)}
                  className="mt-0.5 accent-[#141413]"
                />
                <span>Acepto recibir comunicaciones comerciales de CASAVERA conforme a la política de privacidad (RGPD).</span>
              </label>
              {newsletterError && (
                <p className="text-xs text-[#B91C1C]" role="alert">{newsletterError}</p>
              )}
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
