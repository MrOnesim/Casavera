import { useState, type FormEvent } from 'react';
import { ArrowRight, Search, Users, Package, Zap, ShieldCheck } from 'lucide-react';
import { HERO_IMAGE_URL } from '../data/catalog';
import { isValidEmail } from '../lib/commerce';
import { subscribeNewsletter } from '../lib/storeService';
import type { AppView, Category, GeneralSettings, Product } from '../types';
import { ProductCard } from './ProductCard';
import { Reveal } from './Reveal';
import { SEOHead } from './SEOHead';
import { DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';
import { CountUp } from './CountUp';
import { LazyImage } from './LazyImage';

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
  const publishedCount = products.filter((p) => p.published).length;
  const heroPill = products.find((p) => p.published)?.imageUrl;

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
  ];

  const searchAction = {
    target: 'https://casavera.es/catalogo?q={search_term_string}',
    queryInput: 'required name=search_term_string',
  };

  return (
    <main>
      <SEOHead
        title="CASAVERA — Electrodomésticos y Hogar en España"
        description="Tienda online española especializada en electrodomésticos, pequeños aparatos de cocina, climatización, cuidado personal y soluciones de almacenamiento con IVA incluido."
        canonical="https://casavera.es/"
        ogImage={HERO_IMAGE_URL}
        ogType="website"
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={searchAction}
      />
      {/* Hero — full-bleed background image, editorial overlay */}
      <section className="relative overflow-hidden border-b border-[#E5E5E0] bg-[#141413]">
        <div className="absolute inset-0" aria-hidden="true">
          <LazyImage
            src={HERO_IMAGE_URL}
            alt=""
            className="h-full w-full"
            priority={true}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141413]/85 via-[#141413]/60 to-[#141413]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141413]/50 via-transparent to-transparent" />
        </div>

        <div className="relative mx-auto max-w-[1280px] px-5 py-20 md:px-10 md:py-28 lg:py-36">
          <div className="max-w-2xl animate-rise">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7CF9B] mb-5">
                Colección {settings.campaignPeriod || 'Enero – Abril 2027'} · España
              </p>
              <h1 className="font-serif-display text-[clamp(2.7rem,6vw,4.5rem)] font-medium leading-[1.02] text-white">
                Electrodomésticos sobrios para un{' '}
                {heroPill && (
                  <span className="mx-1 inline-block h-[0.68em] w-[1.85em] overflow-hidden rounded-full align-[-0.1em]" aria-hidden="true">
                    <LazyImage src={heroPill} alt="" className="h-full w-full" priority={true} />
                  </span>
                )}{' '}
                <em className="italic text-[#E7CF9B]">hogar en orden</em>
              </h1>
              <p className="mt-6 text-base text-white/85 leading-relaxed max-w-[46ch]">
                {publishedCount} referencias de cocina, limpieza y cuidado personal. IVA incluido. Pago por transferencia verificada.
              </p>
            </div>

            <div className="mt-10 space-y-5">
              <form onSubmit={handleSearch} className="flex max-w-xl border border-white/40 bg-white shadow-xl">
                <label htmlFor="hero-search" className="sr-only">
                  Buscar productos por nombre, marca o SKU
                </label>
                <input
                  id="hero-search"
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Buscar freidora, espresso, purificador..."
                  className="min-w-0 flex-1 px-4 py-3.5 text-sm bg-transparent text-[#141413] placeholder:text-[#5A5A56]/70 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Buscar en catálogo"
                  className="shrink-0 cursor-pointer px-4 py-3.5 text-[#141413] transition-colors hover:text-[#876E3A] btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#141413] text-xs font-medium tracking-wide hover:bg-[#ECECE8] transition-colors cursor-pointer whitespace-nowrap btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  <span>Explorar catálogo ({publishedCount})</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('offers')}
                  className="text-xs font-medium text-white underline underline-offset-4 decoration-[#E7CF9B] hover:text-[#E7CF9B] transition-colors cursor-pointer whitespace-nowrap btn-interactive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  Ver ofertas de temporada
                </button>
              </div>
            </div>
          </div>

          {/* hero image now rendered as full-bleed section background */}
        </div>

        {/* Editorial stats band */}
        <div className="relative border-t border-white/20 bg-[#141413]/45 backdrop-blur-md">
          <Reveal className="max-w-[1280px] mx-auto px-5 md:px-10 py-8 md:py-10 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 border border-white/20 text-[#E7CF9B] mb-3">
                <Users className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-2xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={publishedCount}
                  duration={2000}
                  delay={100}
                  suffix="+"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/70">Referencias seleccionadas</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 border border-white/20 text-[#E7CF9B] mb-3">
                <ShieldCheck className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-2xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={3}
                  duration={1500}
                  delay={300}
                  suffix=" años"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/70">De garantía legal en España</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 border border-white/20 text-[#E7CF9B] mb-3">
                <Package className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-2xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={settings.freeShippingThreshold}
                  duration={1800}
                  delay={500}
                  prefix="€"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/70">Envío gratuito desde</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 border border-white/20 text-[#E7CF9B] mb-3">
                <Zap className="w-5.5 h-5.5" aria-hidden="true" />
              </div>
              <p className="font-serif-display text-2xl md:text-4xl font-medium text-white tabular-nums mb-1">
                <CountUp
                  end={8}
                  duration={1600}
                  delay={700}
                  suffix="+ años"
                  className="inline"
                />
              </p>
              <p className="text-xs text-white/70">Experiencia en el sector</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Editorial marquee — category index */}
      <div className="overflow-hidden border-b border-[#E5E5E0] bg-[#F6F6F4] py-4" aria-hidden="true">
        <div className="marquee-track flex w-max items-center gap-8 pr-8">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center gap-8">
              {categories.map((cat) => (
                <span key={`${copy}-${cat.id}`} className="flex items-center gap-8 whitespace-nowrap">
                  <span className="font-serif-display text-xl md:text-2xl italic text-[#141413]">{cat.name}</span>
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#A6894E]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Categories editorial index */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-20 border-b border-[#E5E5E0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A] mb-3">
              <span className="text-gold-text">—</span> Categorías
            </p>
            <h2 className="font-serif-display text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05] text-[#141413]">
              Seis familias, <em className="italic text-[#876E3A]">un hogar en orden</em>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="text-xs font-medium text-[#141413] underline underline-offset-4 hover:text-[#876E3A] cursor-pointer self-start sm:self-auto"
          >
            Ver las {publishedCount} referencias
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
                className="group flex items-center justify-between gap-4 py-5 border-t border-[#E5E5E0] text-left hover:border-[#141413] transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <h3 className="font-serif-display text-[22px] leading-tight font-medium text-[#141413] group-hover:text-[#876E3A] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#5A5A56] mt-1.5 tabular-nums">
                    {count} {count === 1 ? 'referencia' : 'referencias'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  {cat.imageUrl && (
                    <LazyImage
                      src={cat.imageUrl}
                      alt=""
                      className="hidden h-14 w-20 object-cover transition-transform duration-500 group-hover:scale-[1.04] sm:block"
                    />
                  )}
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#5A5A56] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#141413]"
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured products */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-20 border-b border-[#E5E5E0]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A] mb-3">
              <span className="text-gold-text">—</span> Selección destacada
            </p>
            <h2 className="font-serif-display text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05] text-[#141413]">
              Imprescindibles{' '}
              {featuredProducts[0] && (
                <span className="mx-1 inline-block h-[0.68em] w-[1.85em] overflow-hidden rounded-full align-[-0.1em]" aria-hidden="true">
                  <LazyImage src={featuredProducts[0].imageUrl} alt="" className="h-full w-full" />
                </span>
              )}{' '}
              <em className="italic text-[#876E3A]">de temporada</em>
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A] mb-3">
                  <span className="text-gold-text">—</span> Ofertas especiales
                </p>
                <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413]">
                  Precios reducidos <em className="italic text-[#876E3A]">hasta abril 2027</em>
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
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A] mb-3">
                  <span className="text-gold-text">—</span> Nuevas incorporaciones
                </p>
                <h2 className="font-serif-display text-[clamp(1.9rem,4vw,2.75rem)] font-medium leading-[1.05] text-[#141413]">
                  Recién llegados <em className="italic text-[#876E3A]">al catálogo</em>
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
        <Reveal className="max-w-xl mx-auto text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A] mb-3">
            <span className="text-gold-text">—</span> Boletín CASAVERA
          </p>
          <h2 className="font-serif-display text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.05] text-[#141413]">
            Novedades y <em className="italic text-[#876E3A]">códigos promocionales</em>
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
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <label htmlFor="newsletter-email" className="sr-only">
                  Correo electrónico para el boletín
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="tu@correo.es"
                  className="flex-1 border-0 border-b-2 border-[#141413] bg-transparent px-1 py-3 text-sm text-[#141413] transition-colors placeholder:italic placeholder:text-[#5A5A56]/70 focus:border-[#A6894E] focus:outline-none"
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
                  className="mt-0.5 accent-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                />
                <span>Acepto recibir comunicaciones comerciales de CASAVERA conforme a la política de privacidad (RGPD).</span>
              </label>
              {newsletterError && (
                <p className="text-xs text-[#B91C1C]" role="alert">{newsletterError}</p>
              )}
            </form>
          )}
        </Reveal>
      </section>
    </main>
  );
}
