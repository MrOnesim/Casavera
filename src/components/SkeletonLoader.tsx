import type { ReactNode } from 'react';

interface SkeletonProductCardProps {
  count?: number;
}

export function SkeletonProductCard({ count = 6 }: SkeletonProductCardProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
      {Array.from({ length: count }).map((_, i) => (
        <article key={i} className="flex flex-col bg-white">
          <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6F6F4]">
            <div className="h-full w-full animate-pulse rounded-none" />
          </div>
          <div className="pt-4 flex flex-col flex-1 space-y-2">
            <div className="h-3 w-32 bg-[#F1F1EE] animate-pulse" />
            <div className="h-4 w-full bg-[#F1F1EE] animate-pulse" />
            <div className="h-4 w-4/5 bg-[#F1F1EE] animate-pulse" />
            <div className="mt-auto pt-4 flex items-end justify-between gap-3 border-b border-[#E5E5E0] pb-4">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <div className="h-5 w-16 bg-[#F1F1EE] animate-pulse tabular-nums" />
                  <div className="h-3 w-12 bg-[#F1F1EE] animate-pulse" />
                </div>
                <div className="h-3 w-24 bg-[#F1F1EE] animate-pulse mt-0.5" />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="h-8 w-8 rounded-full bg-[#F1F1EE] animate-pulse" />
                <button className="h-8 w-20 bg-[#F1F1EE] animate-pulse cursor-not-allowed" />
              </div>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

interface SkeletonProductDetailProps extends Record<string, never> {}

export function SkeletonProductDetail() {
  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-[#F6F6F4] aspect-[4/3] overflow-hidden">
            <div className="h-full w-full animate-pulse rounded-none" />
          </div>
          <div className="grid gap-3 grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[4/3] overflow-hidden bg-[#F6F6F4]">
                <div className="h-full w-full animate-pulse rounded-none" />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <div className="h-4 w-1/3 bg-[#F1F1EE] animate-pulse" />
            <div className="h-6 w-full bg-[#F1F1EE] animate-pulse" />
            <div className="h-3 w-1/2 bg-[#F1F1EE] animate-pulse" />
          </div>
          <div className="border-y border-[#E5E5E0] py-5 space-y-2">
            <div className="flex items-baseline gap-3">
              <div className="h-8 w-24 font-semibold text-[#141413] tabular-nums animate-pulse" />
              <div className="h-4 w-12 text-[#5A5A56] line-through tabular-nums animate-pulse" />
            </div>
            <div className="h-4 w-1/3 text-[#5A5A56] animate-pulse" />
          </div>
          <div className="h-20 w-3/4 text-[#5A5A56] leading-relaxed animate-pulse" />
          <div className="flex items-center gap-3">
            <div className="flex items-center border border-[#E5E5E0] h-10 w-24">
              <div className="h-6 w-6 animate-pulse" />
              <div className="h-6 w-6 animate-pulse" />
            </div>
            <div className="flex-1 h-10 bg-[#F1F1EE] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface SkeletonCatalogHeaderProps extends Record<string, never> {}

export function SkeletonCatalogHeader() {
  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-10 md:py-14">
      <div className="border-b border-[#E5E5E0] pb-8 mb-8 space-y-6">
        <div className="h-4 w-24 bg-[#F1F1EE] animate-pulse" />
        <div className="h-6 w-3/4 font-serif-display text-[#141413] animate-pulse" />
        <div className="flex items-center gap-5 overflow-x-auto py-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-8 w-20 border-b-2 border-transparent animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <div className="md:col-span-5 relative h-9">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 bg-[#F1F1EE] animate-pulse rounded-full" />
            <div className="w-full h-full pl-10 bg-[#F6F6F4] animate-pulse rounded" />
          </div>
          <div className="md:col-span-3 h-9 bg-[#F6F6F4] animate-pulse rounded" />
          <div className="md:col-span-2 h-9 bg-[#F6F6F4] animate-pulse rounded" />
          <div className="md:col-span-2 h-9 bg-[#F6F6F4] animate-pulse rounded" />
        </div>
      </div>
    </div>
  );
}

interface SkeletonToastProps extends Record<string, never> {}

export function SkeletonToast() {
  return (
    <div className="fixed bottom-6 left-6 z-[60] bg-[#141413] text-white px-5 py-3 text-xs tracking-wide shadow-lg border border-white/10 animate-pulse">
      Cargando…
    </div>
  );
}
