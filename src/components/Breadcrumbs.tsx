import { ChevronRight } from 'lucide-react';
import type { Category, Product } from '../types';

interface BreadcrumbsProps {
  items: Array<{ label: string; href?: string }>;
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (items.length <= 1) return null;

  return (
    <nav aria-label="Ruta de navegación" className="mt-4 mb-6 text-[10px] font-medium text-[#5A5A56]">
      <ol className="flex items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={idx} className="flex items-center gap-1.5">
              {!isLast && (
                <a
                  href={item.href}
                  className="text-[#876E3A] hover:text-[#141413] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  {item.label}
                </a>
              )}
              {isLast && <span className="text-[#141413]">{item.label}</span>}
              {!isLast && <ChevronRight className="w-3 h-3" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Helper to build breadcrumbs for a product page
export function buildProductBreadcrumbs(product: Product, categories: Category[]): BreadcrumbsProps['items'] {
  const category = categories.find((c) => c.id === product.categoryId);
  return [
    { label: 'Inicio', href: '/' },
    ...(category ? [{ label: category.name, href: `/?view=catalog&category=${category.id}` }] : []),
    { label: product.name },
  ];
}

// Helper to build breadcrumbs for category page
export function buildCategoryBreadcrumbs(categoryId: string, categories: Category[]): BreadcrumbsProps['items'] {
  const category = categories.find((c) => c.id === categoryId);
  if (!category) return [{ label: 'Inicio', href: '/' }];
  return [{ label: 'Inicio', href: '/' }, { label: category.name }];
}
