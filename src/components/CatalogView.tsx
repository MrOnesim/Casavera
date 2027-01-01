import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Search, X } from 'lucide-react';
import { filterProducts, formatEUR, DEFAULT_GENERAL_SETTINGS } from '../lib/commerce';
import type { Category, Product } from '../types';
import { ProductCard } from './ProductCard';
import { Breadcrumbs, buildCategoryBreadcrumbs } from './Breadcrumbs';
import { SEOHead } from './SEOHead';

interface CatalogViewProps {
  categories: Category[];
  products: Product[];
  initialCategoryId?: string;
  initialQuery?: string;
  onlyOffers?: boolean;
  onFilterChange?: (categoryId: string, query: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function CatalogView({
  categories,
  products,
  initialCategoryId = 'all',
  initialQuery = '',
  onlyOffers = false,
  onFilterChange,
  onSelectProduct,
  onAddToCart,
}: CatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'name_asc'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(600);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    onFilterChange?.(selectedCategory, searchQuery);
  }, [onFilterChange, selectedCategory, searchQuery]);

  const categoryNameById = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const filtered = useMemo(
    () =>
      filterProducts(products, {
        query: searchQuery,
        categoryId: selectedCategory,
        onlyOffers,
        inStockOnly,
        maxPrice,
        sort: sortBy,
      }),
    [products, searchQuery, selectedCategory, onlyOffers, inStockOnly, maxPrice, sortBy]
  );

  const comparedProducts = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const toggleCompare = (product: Product) => {
    setCompareIds((prev) => {
      if (prev.includes(product.id)) return prev.filter((id) => id !== product.id);
      if (prev.length >= 3) return [...prev.slice(1), product.id];
      return [...prev, product.id];
    });
  };

  // Build breadcrumbs for structured data
  const breadcrumbItems = useMemo(() => {
    const items = [
      { name: 'Inicio', url: 'https://casavera.es/' },
      { name: onlyOffers ? 'Ofertas' : 'Catálogo', url: `https://casavera.es/${onlyOffers ? 'ofertas' : 'catalogo'}` },
    ];
    if (initialCategoryId && initialCategoryId !== 'all') {
      const cat = categories.find((c) => c.id === initialCategoryId);
      if (cat) items.push({ name: cat.name, url: `https://casavera.es/categoria/${initialCategoryId}` });
    }
    return items;
  }, [initialCategoryId, onlyOffers, categories]);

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
    <main className="max-w-[1280px] mx-auto px-5 md:px-10 py-10 md:py-14">
      <SEOHead
        title={
          onlyOffers
            ? 'Ofertas especiales | CASAVERA'
            : initialCategoryId && initialCategoryId !== 'all'
            ? `${categories.find((c) => c.id === initialCategoryId)?.name} | CASAVERA`
            : 'Catálogo CASAVERA | Electrodomésticos y Hogar'
        }
        description={
          onlyOffers
            ? 'Descubre nuestra selección de productos con descuento. Envío en España y pago por transferencia bancaria verificada.'
            : initialCategoryId && initialCategoryId !== 'all'
            ? categories.find((c) => c.id === initialCategoryId)?.description
            : 'Catálogo completo de electrodomésticos y hogar con envío en España y pago por transferencia bancaria verificada.'
        }
        canonical={`https://casavera.es/${onlyOffers ? 'ofertas' : initialCategoryId && initialCategoryId !== 'all' ? 'categoria/' + initialCategoryId : 'catalogo'}`}
        ogImage={onlyOffers ? undefined : initialCategoryId && initialCategoryId !== 'all' ? categories.find((c) => c.id === initialCategoryId)?.imageUrl : undefined}
        category={
          initialCategoryId && initialCategoryId !== 'all'
            ? categories.find((c) => c.id === initialCategoryId)
            : undefined
        }
        breadcrumbs={breadcrumbItems}
        organization={orgData}
        searchAction={{
          target: 'https://casavera.es/catalogo?q={search_term_string}',
          queryInput: 'required name=search_term_string',
        }}
      />
      {(initialCategoryId && initialCategoryId !== 'all') || onlyOffers ? (
        <Breadcrumbs items={buildCategoryBreadcrumbs(initialCategoryId, categories)} />
      ) : (
        <Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'Catálogo', href: '/catalogo' }]} />
      )}
      <div className="border-b border-[#E5E5E0] pb-8 mb-8">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> {onlyOffers ? 'Ofertas especiales' : 'Catálogo CASAVERA'}
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-serif-display text-[clamp(2.4rem,5vw,3.6rem)] font-medium leading-[1.02] text-[#141413]">
            {onlyOffers ? (
              <>Selección <em className="italic text-[#876E3A]">con descuento</em></>
            ) : (
              <>Todas las <em className="italic text-[#876E3A]">referencias</em></>
            )}
          </h1>
          <p className="text-xs text-[#5A5A56] tabular-nums">
            Mostrando {filtered.length} de {products.filter((p) => p.published).length} productos · IVA incluido
          </p>
        </div>

        {/* Category segmented buttons */}
        <div className="mt-6 flex items-center gap-5 overflow-x-auto" role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`border-b-2 px-1 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${
              selectedCategory === 'all'
                ? 'border-[#A6894E] text-[#141413]'
                : 'border-transparent text-[#5A5A56] hover:border-[#E5E5E0] hover:text-[#141413]'
            }`}
          >
            Todas
          </button>
          {categories.map((cat) => {
            const shortLabel = cat.name
              .replace(' y pequeños electrodomésticos', '')
              .replace(' y mantenimiento', '')
              .replace(' y calidad del aire', '')
              .replace(' y ropa', '')
              .replace('Organización y almacenamiento', 'Almacenamiento')
              .replace('Otros productos para el hogar', 'Otros hogar');
            return (
              <button
                key={cat.id}
                type="button"
                aria-label={cat.name}
                onClick={() => setSelectedCategory(cat.id)}
                className={`border-b-2 px-1 py-2 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E] ${
                  selectedCategory === cat.id
                    ? 'border-[#A6894E] text-[#141413]'
                    : 'border-transparent text-[#5A5A56] hover:border-[#E5E5E0] hover:text-[#141413]'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>

        {/* Search & filter controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar en catálogo
            </label>
            <Search className="w-4 h-4 text-[#5A5A56] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="catalog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, marca o SKU..."
              className="w-full pl-10 pr-4 py-2.5 border border-[#E5E5E0] text-sm text-[#141413] focus-visible:outline-none focus-visible:border-[#141413]"
            />
          </div>

          <div className="md:col-span-3 flex items-center gap-3 text-xs text-[#5A5A56]">
            <label htmlFor="price-range" className="whitespace-nowrap">
              Hasta <span className="font-mono text-[#141413]">{maxPrice} €</span>
            </label>
            <input
              id="price-range"
              type="range"
              min={30}
              max={600}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#141413]"
            />
          </div>

          <div className="md:col-span-2">
            <label className="flex items-center gap-2 text-xs text-[#5A5A56] cursor-pointer whitespace-nowrap">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#141413] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
              />
              Solo en stock
            </label>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="catalog-sort" className="sr-only">Ordenar productos</label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full px-3 py-2.5 border border-[#E5E5E0] bg-white text-xs text-[#141413] focus-visible:outline-none focus-visible:border-[#141413]"
            >
              <option value="featured">Orden destacado</option>
              <option value="price_asc">Precio: menor a mayor</option>
              <option value="price_desc">Precio: mayor a menor</option>
              <option value="name_asc">Nombre (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#E5E5E0] bg-[#F6F6F4]">
          <p className="font-serif-display text-2xl text-[#141413]">Sin coincidencias</p>
          <p className="text-sm text-[#5A5A56] mt-2">
            Prueba ajustando los filtros de búsqueda, categoría o precio máximo.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setInStockOnly(false);
              setMaxPrice(600);
            }}
            className="mt-5 px-5 py-2.5 bg-[#141413] text-white text-xs font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              categoryName={categoryNameById.get(product.categoryId)}
              isCompared={compareIds.includes(product.id)}
              onSelect={onSelectProduct}
              onAddToCart={onAddToCart}
              onToggleCompare={toggleCompare}
            />
          ))}
        </div>
      )}

      {/* Floating compare bar */}
      {comparedProducts.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 flex max-w-[92vw] flex-wrap items-center justify-center gap-x-5 gap-y-2 bg-[#141413] px-5 py-3 text-white shadow-xl">
          <div className="flex items-center gap-2 text-xs">
            <ArrowLeftRight className="w-4 h-4 text-[#A6894E]" aria-hidden="true" />
            <span className="whitespace-nowrap">
              {comparedProducts.length} {comparedProducts.length === 1 ? 'producto' : 'productos'} para comparar
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCompareOpen(true)}
            className="px-3.5 py-1.5 bg-white text-[#141413] text-xs font-medium whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            Comparar
          </button>
          <button
            type="button"
            onClick={() => setCompareIds([])}
            aria-label="Limpiar comparador"
            className="text-white/70 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Comparison Dialog */}
      {compareOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Comparador de productos"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-white w-full max-w-4xl max-h-[85vh] overflow-auto p-6 md:p-8 border border-[#E5E5E0]">
            <div className="flex items-center justify-between border-b border-[#E5E5E0] pb-4 mb-6">
              <h2 className="font-serif-display text-2xl text-[#141413]">Comparativa técnica</h2>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                aria-label="Cerrar comparativa"
                className="p-2 text-[#5A5A56] hover:text-[#141413] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5E5E0]">
                    <th className="py-3 pr-4 text-xs font-medium text-[#5A5A56] w-36">Atributo</th>
                    {comparedProducts.map((p) => (
                      <th key={p.id} className="py-3 px-4 font-semibold text-[#141413] min-w-[180px]">
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F1EE] text-xs">
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">SKU</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 font-mono">{p.sku}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">Precio (IVA inc.)</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 font-semibold tabular-nums">{formatEUR(p.price)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">Marca / Modelo</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">{p.brand || '—'} / {p.model || '—'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">Dimensiones</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">{p.dimensions || '—'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">Peso</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 tabular-nums">{p.weightKg ? `${p.weightKg} kg` : '—'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">Stock</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4 tabular-nums">{p.stock} uds.</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-[#5A5A56]">Acción</td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-4">
                        <button
                          type="button"
                          disabled={p.stock <= 0}
                          onClick={() => {
                            onAddToCart(p);
                            setCompareOpen(false);
                          }}
                          className="px-4 py-2 bg-[#141413] text-white text-xs cursor-pointer disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                        >
                          Añadir al carrito
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
