import type { AppView, LegalPageKey } from '../types';

const LEGAL_PAGE_KEYS: LegalPageKey[] = [
  'aviso-legal',
  'privacidad',
  'cookies',
  'condiciones',
  'devoluciones',
  'garantias',
  'envios',
];

export interface AppRoute {
  view: AppView;
  productId?: string;
  categoryId?: string;
  searchQuery?: string;
  trackingCode?: string;
  legalPage?: LegalPageKey;
}

export type AppRouteParams = Omit<AppRoute, 'view'>;

function decodePathPart(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function parseAppRoute(pathname: string, search = ''): AppRoute {
  const path = pathname.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(search);

  if (path === '/') return { view: 'home' };
  if (path === '/admin') return { view: 'admin' };
  if (path === '/catalogo') {
    return {
      view: 'catalog',
      categoryId: query.get('categoria') || 'all',
      searchQuery: query.get('q') || '',
    };
  }
  if (path === '/ofertas') return { view: 'offers' };
  if (path === '/pago' || path === '/checkout') return { view: 'checkout' };
  if (path === '/seguimiento') return { view: 'tracking', trackingCode: query.get('codigo') || '' };
  if (path === '/contacto') return { view: 'contact' };
  if (path === '/sobre-nosotros') return { view: 'about' };
  if (path === '/login') return { view: 'auth' };
  if (path === '/cuenta') return { view: 'account' };
  if (path === '/legal') return { view: 'legal', legalPage: 'aviso-legal' };
  if (path.startsWith('/legal/')) {
    const legalPage = decodePathPart(path.slice('/legal/'.length)) as LegalPageKey;
    return LEGAL_PAGE_KEYS.includes(legalPage) ? { view: 'legal', legalPage } : { view: 'not-found' };
  }
  if (path.startsWith('/producto/')) {
    const productId = decodePathPart(path.slice('/producto/'.length));
    return productId ? { view: 'product', productId } : { view: 'not-found' };
  }
  if (path === '/404') return { view: 'not-found' };
  return { view: 'not-found' };
}

export function buildAppPath(view: AppView, params: AppRouteParams = {}): string {
  switch (view) {
    case 'home':
      return '/';
    case 'catalog': {
      const query = new URLSearchParams();
      if (params.categoryId && params.categoryId !== 'all') query.set('categoria', params.categoryId);
      if (params.searchQuery) query.set('q', params.searchQuery);
      const queryString = query.toString();
      return queryString ? `/catalogo?${queryString}` : '/catalogo';
    }
    case 'offers':
      return '/ofertas';
    case 'product':
      return params.productId ? `/producto/${encodeURIComponent(params.productId)}` : '/404';
    case 'checkout':
      return '/pago';
    case 'tracking': {
      const query = new URLSearchParams();
      if (params.trackingCode) query.set('codigo', params.trackingCode);
      const queryString = query.toString();
      return queryString ? `/seguimiento?${queryString}` : '/seguimiento';
    }
    case 'contact':
      return '/contacto';
    case 'about':
      return '/sobre-nosotros';
    case 'legal':
      return `/legal/${params.legalPage || 'aviso-legal'}`;
    case 'auth':
      return '/login';
    case 'account':
      return '/cuenta';
    case 'admin':
      return '/admin';
    case 'not-found':
      return '/404';
  }
}
