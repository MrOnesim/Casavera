import { useState } from 'react';
import { ArrowLeftRight, Plus, Star, AlertCircle, CheckCircle2, Package } from 'lucide-react';
import { AVAILABILITY_LABELS, computeAvailability, formatEUR } from '../lib/commerce';
import type { Product } from '../types';
import { LazyImage } from './LazyImage';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
  isCompared?: boolean;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onToggleCompare?: (product: Product) => void;
}

export function ProductCard({
  product,
  categoryName,
  isCompared = false,
  onSelect,
  onAddToCart,
  onToggleCompare,
}: ProductCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const discountPct =
    product.previousPrice && product.previousPrice > product.price
      ? Math.round((1 - product.price / product.previousPrice) * 100)
      : 0;

  return (
    <article className="group flex flex-col bg-white transition-transform duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#F6F6F4] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
      >
        <LazyImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full"
          onError={() => setImgFailed(true)}
        />
        {discountPct > 0 && (
          <span className="absolute left-3 top-3 bg-[#141413] px-2 py-1 text-[11px] font-semibold tabular-nums text-white">
            −{discountPct}%
          </span>
        )}
        {product.isNew && discountPct === 0 && (
          <span className="absolute left-3 top-3 bg-[#A6894E] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
            Nuevo
          </span>
        )}

        {/* Stock Status Badge */}
        {(() => {
          const availability = computeAvailability(product.stock);
          const isLowStock = availability === 'pocas_unidades';
          const isOutOfStock = availability === 'agotado';

          if (isOutOfStock) {
            return (
              <span className="absolute right-3 top-3 bg-[#B91C1C] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white flex items-center gap-1">
                <AlertCircle className="w-3 h-3" aria-hidden="true" />
                Agotado
              </span>
            );
          }
          if (isLowStock) {
            return (
              <span className="absolute right-3 top-3 bg-[#D97706] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white flex items-center gap-1">
                <Package className="w-3 h-3" aria-hidden="true" />
                Pocas unidades ({product.stock})
              </span>
            );
          }
          return (
            <span className="absolute right-3 top-3 bg-[#16A34A] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              En stock
            </span>
          );
        })()}
      </button>

      <div className="pt-4 flex flex-col flex-1">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#876E3A]">
          {categoryName || product.brand || 'CASAVERA'}
        </p>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="text-left font-serif-display text-[21px] font-medium leading-tight text-[#141413] transition-colors hover:text-[#876E3A] cursor-pointer"
        >
          {product.name}
        </button>

        {product.shortDescription && (
          <p className="mt-1.5 text-[13px] text-[#5A5A56] leading-relaxed line-clamp-2">
            {product.shortDescription}
          </p>
        )}

        {(product.rating !== undefined && product.reviewCount !== undefined) && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#5A5A56]">
            <div className="flex items-center gap-0.5 text-gold-text" aria-label={`${product.rating} de 5 estrellas`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="w-3 h-3"
                  fill={i < Math.round(product.rating!) ? 'currentColor' : 'none'}
                  stroke="currentColor"
                />
              ))}
            </div>
            <span className="font-medium text-[#141413]">{product.rating.toFixed(1)}</span>
            <span aria-hidden="true">·</span>
            <span>({product.reviewCount} reseñas)</span>
          </div>
        )}

        <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-b border-[#E5E5E0] pb-4">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="font-serif-display text-[22px] font-semibold leading-none text-[#141413] tabular-nums">
                {formatEUR(product.price)}
              </span>
              {product.previousPrice && product.previousPrice > product.price && (
                <span className="text-xs text-[#5A5A56] line-through tabular-nums">
                  {formatEUR(product.previousPrice)}
                </span>
              )}
            </div>
            {(() => {
              const availability = computeAvailability(product.stock);
              return (
                <span className="text-[11px] text-[#5A5A56] mt-0.5 flex items-center gap-1">
                  <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold uppercase tracking-[0.1em] ${
                    availability === 'agotado' ? 'bg-[#B91C1C]/10 text-[#B91C1C]' :
                    availability === 'pocas_unidades' ? 'bg-[#D97706]/10 text-[#D97706]' :
                    'bg-[#16A34A]/10 text-[#16A34A]'
                  }`}>
                    {AVAILABILITY_LABELS[availability]}
                    {availability === 'pocas_unidades' && ` (${product.stock})`}
                  </span>
                  <span aria-hidden="true">·</span> IVA incluido
                </span>
              );
            })()}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                aria-label={`${isCompared ? 'Quitar de' : 'Añadir a'} comparador: ${product.name}`}
                aria-pressed={isCompared}
                className={`p-2 border transition-colors cursor-pointer btn-interactive ${
                  isCompared
                    ? 'border-[#A6894E] bg-[#A6894E]/10 text-[#876E3A]'
                    : 'border-[#E5E5E0] text-[#5A5A56] hover:border-[#141413] hover:text-[#141413]'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => onAddToCart(product)}
              aria-label={`Añadir al carrito: ${product.name}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#141413] text-white text-xs font-medium hover:bg-[#2a2a27] disabled:bg-[#E5E5E0] disabled:text-[#5A5A56] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer btn-interactive"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{product.stock <= 0 ? 'Agotado' : 'Añadir'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
