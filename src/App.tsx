import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
const AdminPanel = lazy(() =>
  import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel }))
);
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { ChatButton } from './components/ChatButton';
import { CookieBanner } from './components/CookieBanner';
import { CheckoutView } from './components/CheckoutView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { AuthView } from './components/AuthView';
import { ContactView, LegalView } from './components/LegalContactView';
import { NotFoundView } from './components/NotFoundView';
import { AboutView } from './components/AboutView';
import { ProductDetailView } from './components/ProductDetailView';
import { SkeletonCatalogHeader, SkeletonProductCard } from './components/SkeletonLoader';
import { TrackingView } from './components/TrackingView';
import { SkipLink } from './components/SkipLink';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_PROMOTIONS } from './data/catalog';
import { calculateCartTotals, DEFAULT_GENERAL_SETTINGS } from './lib/commerce';
import { buildAppPath, parseAppRoute } from './lib/routing';
import { supabase, testConnection } from './lib/supabase';
import {
  fetchBankSettings,
  fetchCategories,
  fetchGeneralSettings,
  fetchProducts,
  fetchPromotionByCode,
} from './lib/storeService';
import type {
  AppView,
  BankSettings,
  CartItem,
  Category,
  GeneralSettings,
  LegalPageKey,
  Product,
  Promotion,
} from './types';

const CART_STORAGE_KEY = 'casavera_cart_v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [initialRoute] = useState(() => parseAppRoute(window.location.pathname, window.location.search));
  const [view, setView] = useState<AppView>(initialRoute.view);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialRoute.categoryId || 'all');
  const [searchQuery, setSearchQuery] = useState(initialRoute.searchQuery || '');
  const [routeProductId, setRouteProductId] = useState(initialRoute.productId || '');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(
    INITIAL_PRODUCTS.find((product) => product.id === initialRoute.productId) || null
  );
  const [trackingCode, setTrackingCode] = useState(initialRoute.trackingCode || '');
  const [legalPage, setLegalPage] = useState<LegalPageKey>(initialRoute.legalPage || 'aviso-legal');
  const [isLoading, setIsLoading] = useState(true);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>(DEFAULT_GENERAL_SETTINGS);
  const [bankSettings, setBankSettings] = useState<BankSettings | null>(null);
  const [catalogSeededInDb, setCatalogSeededInDb] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(loadSavedCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartClosing, setCartClosing] = useState(false);
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [promoError, setPromoError] = useState('');
  const [toast, setToast] = useState('');
  const [toastExiting, setToastExiting] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    void testConnection();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadStorefrontData = useCallback(async () => {
    try {
      const [dbCats, dbProds, dbGeneral, dbBank] = await Promise.all([
        fetchCategories(false).catch(() => []),
        fetchProducts(false).catch(() => []),
        fetchGeneralSettings().catch(() => DEFAULT_GENERAL_SETTINGS),
        fetchBankSettings().catch(() => null),
      ]);

      if (dbCats.length > 0) setCategories(dbCats);
      if (dbProds.length > 0) {
        setProducts(dbProds);
        setCatalogSeededInDb(true);
      }
      setGeneralSettings(dbGeneral);
      setBankSettings(dbBank);
    } catch {
      // Keep local catalog view available if Firestore is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    void loadStorefrontData().finally(() => setIsLoading(false));
  }, [loadStorefrontData]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const showToast = (msg: string) => {
    setToastExiting(false);
    setToast(msg);
    setTimeout(() => {
      setToastExiting(true);
      setTimeout(() => setToast(''), 200); // Match toast-exit animation duration
    }, 2600);
  };

  const navigate = (next: AppView, params: Partial<{
    productId: string;
    categoryId: string;
    searchQuery: string;
    trackingCode: string;
    legalPage: LegalPageKey;
  }> = {}) => {
    const routeParams = {
      productId: params.productId || (next === 'product' ? selectedProduct?.id : undefined),
      categoryId: params.categoryId ?? (next === 'catalog' ? selectedCategoryId : undefined),
      searchQuery: params.searchQuery ?? (next === 'catalog' ? searchQuery : undefined),
      trackingCode: params.trackingCode || undefined,
      legalPage: params.legalPage || (next === 'legal' ? legalPage : undefined),
    };
    const nextPath = buildAppPath(next, routeParams);

    // Use View Transitions API for smooth page transitions
    const doTransition = () => {
      setView(next);
      if (window.location.pathname + window.location.search !== nextPath) {
        window.history.pushState({ view: next }, '', nextPath);
      }
      if (next === 'catalog') {
        setSelectedCategoryId(routeParams.categoryId || 'all');
        setSearchQuery(routeParams.searchQuery || '');
      }
      if (next === 'product') {
        setRouteProductId(routeParams.productId || '');
        setSelectedProduct(
          products.find((product) => product.id === routeParams.productId) ||
            INITIAL_PRODUCTS.find((product) => product.id === routeParams.productId) ||
            null
        );
      } else {
        setRouteProductId('');
      }
      if (next === 'tracking') setTrackingCode(routeParams.trackingCode || '');
      if (next === 'legal') setLegalPage(routeParams.legalPage || 'aviso-legal');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (document.startViewTransition) {
      document.startViewTransition(doTransition);
    } else {
      doTransition();
    }
  };

  const handleCatalogFilterChange = useCallback((categoryId: string, query: string) => {
    setSelectedCategoryId(categoryId);
    setSearchQuery(query);
    const nextPath = buildAppPath('catalog', { categoryId, searchQuery: query });
    if (window.location.pathname + window.location.search !== nextPath) {
      window.history.replaceState(window.history.state, '', nextPath);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const route = parseAppRoute(window.location.pathname, window.location.search);
      setView(route.view);
      setSelectedCategoryId(route.categoryId || 'all');
      setSearchQuery(route.searchQuery || '');
      setRouteProductId(route.productId || '');
      setSelectedProduct(
        products.find((product) => product.id === route.productId) ||
          INITIAL_PRODUCTS.find((product) => product.id === route.productId) ||
          null
      );
      setTrackingCode(route.trackingCode || '');
      setLegalPage(route.legalPage || 'aviso-legal');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [products]);

  useEffect(() => {
    if (!routeProductId) return;
    const product = products.find((item) => item.id === routeProductId);
    if (product) setSelectedProduct(product);
  }, [products, routeProductId]);

  const handleAddToCart = (product: Product, quantity = 1) => {
    if (product.stock <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        const nextQty = Math.min(product.stock, existing.quantity + quantity);
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty, maxStock: product.stock } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          sku: product.sku,
          name: product.name,
          price: product.price,
          quantity: Math.min(product.stock, quantity),
          imageUrl: product.imageUrl,
          maxStock: product.stock,
        },
      ];
    });
    showToast(`Añadido: ${product.name}`);
  };

  const handleUpdateQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: Math.min(item.maxStock, quantity) } : item))
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const handleApplyPromo = async (code: string) => {
    setPromoError('');
    const totals = calculateCartTotals(cart, generalSettings, null);
    let promo = await fetchPromotionByCode(code);
    if (!promo && !catalogSeededInDb) {
      promo = INITIAL_PROMOTIONS.find((p) => p.code === code && p.active) || null;
    }
    if (!promo) {
      setPromoError('Código no válido o caducado.');
      return;
    }
    if (totals.subtotal < promo.minSubtotal) {
      setPromoError(`Importe mínimo requerido: ${promo.minSubtotal} €.`);
      return;
    }
    setAppliedPromo(promo);
    showToast(`Código ${promo.code} aplicado`);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeProduct = routeProductId
    ? products.find((product) => product.id === routeProductId) ||
      (selectedProduct?.id === routeProductId ? selectedProduct : null)
    : selectedProduct;

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#141413] view-transition-page">
        <SkipLink />
        {view !== 'admin' && (
          <Header
            currentView={view}
            cartCount={totalItems}
            settings={generalSettings}
            onNavigate={(v) => {
              if (v === 'catalog') {
                setSelectedCategoryId('all');
                setSearchQuery('');
                navigate(v, { categoryId: 'all', searchQuery: '' });
                return;
              }
              navigate(v);
            }}
            onOpenCart={() => {
              setCartClosing(false);
              setCartOpen(true);
            }}
            user={user}
            authReady={authReady}
            onLogin={() => navigate('home')}
            onLogout={() => {
              navigate('home');
              showToast('Sesión cerrada');
            }}
          />
        )}
        {view === 'product' && !activeProduct && !isLoading && (
          <NotFoundView settings={generalSettings} onNavigate={navigate} />
        )}

        <main className="flex-1 view-transition-page" id="main-content" style={{ viewTransitionName: `page-${view}` }}>
          {isLoading && (
            <>
              <SkeletonCatalogHeader />
              <SkeletonProductCard count={6} />
            </>
          )}
          {!isLoading && view === 'home' && (
            <HomeView
              categories={categories}
              products={products}
              settings={generalSettings}
              onSelectCategory={(catId) => {
                setSelectedCategoryId(catId);
                setSearchQuery('');
                navigate('catalog', { categoryId: catId, searchQuery: '' });
              }}
              onSelectProduct={(prod) => {
                setSelectedProduct(prod);
                navigate('product', { productId: prod.id });
              }}
              onAddToCart={(prod) => handleAddToCart(prod, 1)}
              onNavigate={navigate}
              onSearchSubmit={(q) => {
                setSelectedCategoryId('all');
                setSearchQuery(q);
                navigate('catalog', { categoryId: 'all', searchQuery: q });
              }}
            />
          )}

          {view === 'catalog' && (
            <CatalogView
              key={`cat-${selectedCategoryId}-${searchQuery}`}
              categories={categories}
              products={products}
              initialCategoryId={selectedCategoryId}
              initialQuery={searchQuery}
              onFilterChange={handleCatalogFilterChange}
              onSelectProduct={(prod) => {
                setSelectedProduct(prod);
                navigate('product', { productId: prod.id });
              }}
              onAddToCart={(prod) => handleAddToCart(prod, 1)}
            />
          )}

          {view === 'offers' && (
            <CatalogView
              key="offers"
              categories={categories}
              products={products}
              onlyOffers
              onSelectProduct={(prod) => {
                setSelectedProduct(prod);
                navigate('product', { productId: prod.id });
              }}
              onAddToCart={(prod) => handleAddToCart(prod, 1)}
            />
          )}

          {view === 'product' && activeProduct && (
            <ProductDetailView
              product={activeProduct}
              allProducts={products}
              categories={categories}
              onBack={() => navigate('catalog')}
              onSelectProduct={(prod) => {
                setSelectedProduct(prod);
                navigate('product', { productId: prod.id });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onAddToCart={handleAddToCart}
            />
          )}

          {view === 'checkout' && (
            <CheckoutView
              items={cart}
              settings={generalSettings}
              bankSettings={bankSettings}
              appliedPromo={appliedPromo}
              allProducts={products}
              categories={categories}
              user={user}
              onOrderCreated={(code) => {
                setTrackingCode(code);
                showToast(`Pedido ${code} creado`);
              }}
              onClearCart={() => {
                setCart([]);
                setAppliedPromo(null);
              }}
              onGoTracking={(code) => {
                setTrackingCode(code);
                navigate('tracking', { trackingCode: code });
              }}
              onBackToCatalog={() => navigate('catalog')}
              onAddToCart={handleAddToCart}
            />
          )}

          {view === 'tracking' && <TrackingView initialCode={trackingCode} />}

          {view === 'auth' && (
            <AuthView
              user={user}
              authReady={authReady}
              onLogin={() => navigate('home')}
              onLogout={() => {
                navigate('home');
                showToast('Sesión cerrada');
              }}
              onNavigateToHome={() => navigate('home')}
            />
          )}

          {view === 'account' && (
            <AuthView
              user={user}
              authReady={authReady}
              onLogin={() => navigate('home')}
              onLogout={() => {
                navigate('home');
                showToast('Sesión cerrada');
              }}
              onNavigateToHome={() => navigate('home')}
            />
          )}

          {view === 'not-found' && (
            <NotFoundView
              settings={generalSettings}
              onNavigate={navigate}
            />
          )}

          {view === 'contact' && <ContactView settings={generalSettings} />}

          {view === 'about' && <AboutView settings={generalSettings} />}

          {view === 'legal' && <LegalView pageKey={legalPage} settings={generalSettings} />}

          {view === 'admin' && (
            <Suspense
              fallback={
                <main className="mx-auto flex min-h-[50vh] max-w-[1280px] items-center justify-center px-5 py-20 text-sm text-[#5A5A56]">
                  Cargando panel administrativo…
                </main>
              }
            >
              <AdminPanel
                user={user}
                authReady={authReady}
                generalSettings={generalSettings}
                onStoreDataChanged={loadStorefrontData}
              />
            </Suspense>
          )}
        </main>

        {view !== 'admin' && (
          <Footer
            settings={generalSettings}
            onNavigate={navigate}
            onOpenLegal={(key) => {
              setLegalPage(key);
              navigate('legal', { legalPage: key });
            }}
          />
        )}

        {view !== 'admin' && (
          <CartDrawer
            open={cartOpen && !cartClosing}
            items={cart}
            settings={generalSettings}
            appliedPromo={appliedPromo}
            promoError={promoError}
            onClose={() => {
              setCartClosing(true);
              setTimeout(() => {
                setCartOpen(false);
                setCartClosing(false);
              }, 200); // Match drawer-exit animation duration
            }}
            onUpdateQuantity={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onApplyPromo={handleApplyPromo}
            onRemovePromo={() => {
              setAppliedPromo(null);
              setPromoError('');
            }}
            onCheckout={() => {
              setCartOpen(false);
              navigate('checkout');
            }}
          />
        )}

        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 left-6 z-[60] bg-[#141413] text-white px-5 py-3 text-xs tracking-wide shadow-lg border border-white/10 ${!toastExiting ? 'toast-enter' : 'toast-exit'}`}
          >
            {toast}
          </div>
        )}

        {view !== 'admin' && (
          <>
            <ChatButton settings={{ supportPhone: generalSettings.supportPhone, supportEmail: generalSettings.supportEmail }} />
            <CookieBanner />
          </>
        )}
      </div>
    </ErrorBoundary>
  );
}
