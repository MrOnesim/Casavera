import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import { LogOut, RefreshCw, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  fetchAdminMe,
  fetchAdminNewsletter,
  fetchAdminOrders,
  fetchAdminPromotions,
  fetchAdminReceipts,
  fetchAdminReviews,
  fetchAdminUsers,
  fetchAuditLogs,
  fetchBankSettings,
  fetchCategories,
  fetchEmailNotifications,
  fetchGeneralSettings,
  fetchProducts,
} from '../lib/storeService';
import type {
  AdminUserRecord,
  AuditLogRecord,
  BankSettings,
  Category,
  EmailNotificationRecord,
  GeneralSettings,
  NewsletterRecord,
  OrderRecord,
  Product,
  Promotion,
  ReceiptSubmissionRecord,
  ReviewRecord,
} from '../types';
import { AdminOrdersModule } from './admin/AdminOrdersModule';
import { AdminProductsModule } from './admin/AdminProductsModule';
import { AdminReportsModule } from './admin/AdminReportsModule';
import { AdminSettingsModules } from './admin/AdminSettingsModules';

type AdminTab =
  | 'dashboard'
  | 'productos'
  | 'categorias'
  | 'inventario'
  | 'pedidos'
  | 'pagos'
  | 'justificantes'
  | 'clientes'
  | 'envios'
  | 'promociones'
  | 'resenas'
  | 'banco'
  | 'general'
  | 'administradores'
  | 'informes'
  | 'auditoria';

const SIDEBAR_ITEMS: Array<{ id: AdminTab; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'productos', label: 'Productos' },
  { id: 'categorias', label: 'Categorías' },
  { id: 'inventario', label: 'Inventario' },
  { id: 'pedidos', label: 'Pedidos' },
  { id: 'pagos', label: 'Pagos' },
  { id: 'justificantes', label: 'Justificantes' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'envios', label: 'Envíos' },
  { id: 'promociones', label: 'Promociones' },
  { id: 'resenas', label: 'Reseñas' },
  { id: 'banco', label: 'Configuración bancaria' },
  { id: 'general', label: 'Configuración general' },
  { id: 'administradores', label: 'Administradores' },
  { id: 'informes', label: 'Informes y estadísticas' },
  { id: 'auditoria', label: 'Auditoría y correos' },
];

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  generalSettings: GeneralSettings;
  onStoreDataChanged: () => Promise<void>;
}

export function AdminPanel({
  user,
  authReady,
  generalSettings,
  onStoreDataChanged,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [authError, setAuthError] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [receipts, setReceipts] = useState<ReceiptSubmissionRecord[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [bankSettings, setBankSettings] = useState<BankSettings | null>(null);
  const [liveGeneral, setLiveGeneral] = useState<GeneralSettings>(generalSettings);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [notifications, setNotifications] = useState<EmailNotificationRecord[]>([]);
  const [newsletter, setNewsletter] = useState<NewsletterRecord[]>([]);
  const [adminRecord, setAdminRecord] = useState<AdminUserRecord | null>(null);

  // Admin identity is enforced by the database (admins table + RLS + RPCs).
  // The panel only mirrors it for gating the UI.
  const isAuthorizedAdmin = Boolean(user?.email_confirmed_at) && Boolean(adminRecord?.active);

  useEffect(() => {
    let cancelled = false;
    if (!user?.email_confirmed_at) {
      setAdminRecord(null);
      return;
    }
    void fetchAdminMe()
      .then((record) => {
        if (!cancelled) setAdminRecord(record);
      })
      .catch(() => {
        if (!cancelled) setAdminRecord(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadAll = useCallback(async () => {
    if (!isAuthorizedAdmin) return;
    setLoading(true);
    try {
      const [
        prods,
        cats,
        ords,
        rcps,
        promos,
        revs,
        bank,
        gen,
        adms,
        logs,
        notifs,
        subs,
      ] = await Promise.all([
        fetchProducts(true),
        fetchCategories(true),
        fetchAdminOrders(),
        fetchAdminReceipts(),
        fetchAdminPromotions(),
        fetchAdminReviews(),
        fetchBankSettings(),
        fetchGeneralSettings(),
        fetchAdminUsers(),
        fetchAuditLogs(),
        fetchEmailNotifications(),
        fetchAdminNewsletter(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setReceipts(rcps);
      setPromotions(promos);
      setReviews(revs);
      setBankSettings(bank);
      setLiveGeneral(gen);
      setAdmins(adms);
      setAuditLogs(logs);
      setNotifications(notifs);
      setNewsletter(subs);
      await onStoreDataChanged();
    } catch {
      setAuthError('Tu cuenta no tiene permisos administrativos en la base de datos.');
    } finally {
      setLoading(false);
    }
  }, [isAuthorizedAdmin, onStoreDataChanged]);

  useEffect(() => {
    if (authReady && isAuthorizedAdmin) {
      setAuthError('');
      void loadAll();
    }
  }, [authReady, isAuthorizedAdmin, loadAll]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) {
        setAuthError('Google no está configurado en este proyecto todavía. Utiliza el acceso con correo de arriba.');
      }
    } catch {
      setAuthError('Google no está configurado en este proyecto todavía. Utiliza el acceso con correo de arriba.');
    }
  };

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const { error } = await supabase.auth.signInWithPassword({
      email: adminEmail.trim(),
      password: adminPassword,
    });
    if (error) {
      setAuthError('Correo o contraseña incorrectos.');
    }
  };

  if (!authReady) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center text-sm text-[#5A5A56]">
        Comprobando sesión...
      </main>
    );
  }

  if (!user || !isAuthorizedAdmin) {
    return (
      <main className="max-w-md mx-auto px-5 py-20">
        <div className="border border-[#E5E5E0] bg-white p-10 text-center space-y-5">
          <Shield className="w-7 h-7 text-[#876E3A] mx-auto" aria-hidden="true" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">N°01 — Área restringida</p>
            <h1 className="font-serif-display text-4xl font-medium text-[#141413]">Panel <em className="italic text-[#876E3A]">Administrativo</em></h1>
          </div>
          <p className="text-xs text-[#5A5A56] leading-relaxed">
            Inicia sesión con tu cuenta verificada de administrador para gestionar productos, inventario, justificantes bancarios y configuración de CASAVERA.
          </p>
          {authError && <p className="text-xs text-[#B91C1C]">{authError}</p>}
          {user && !isAuthorizedAdmin && (
            <div className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#B91C1C]/30 p-3">
              La sesión actual ({user.email}) no tiene permisos de administrador.
            </div>
          )}
          <form onSubmit={handleEmailSignIn} className="space-y-3 text-left">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">Acceso con correo</p>
            <div>
              <label htmlFor="admin-email" className="mb-1 block text-xs font-medium text-[#141413]">
                Correo de administrador
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="gracaonesim@gmail.com"
                className="w-full border border-[#E5E5E0] bg-white px-3 py-2.5 text-sm focus:border-[#141413] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1 block text-xs font-medium text-[#141413]">
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#E5E5E0] bg-white px-3 py-2.5 text-sm focus:border-[#141413] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full cursor-pointer bg-[#141413] py-3 text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#2a2a27]"
            >
              Entrar al panel
            </button>
          </form>

          <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#5A5A56]" aria-hidden="true">
            <span className="h-px flex-1 bg-[#E5E5E0]" />
            o
            <span className="h-px flex-1 bg-[#E5E5E0]" />
          </p>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleSignIn}
              className="w-full py-3 bg-[#141413] text-white text-xs font-medium tracking-wide hover:bg-[#2a2a27] cursor-pointer"
            >
              Iniciar sesión con Google
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void supabase.auth.signOut()}
                className="w-full py-2.5 border border-[#E5E5E0] text-xs text-[#5A5A56] cursor-pointer"
              >
                Cerrar sesión
              </button>
            )}
          </div>

          {/* email form moved above (primary access) */}
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F6F6F4] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#E5E5E0] flex flex-col">
        <div className="px-5 py-5 border-b border-[#E5E5E0]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">CASAVERA<span className="text-[#A6894E]">.</span> Admin</p>
          <p className="mt-1 truncate text-xs text-[#5A5A56]">{user.email}</p>
        </div>

        <nav aria-label="Módulos administrativos" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {SIDEBAR_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex items-baseline gap-2 px-3 py-2 text-left whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#141413] text-white'
                  : 'text-[#5A5A56] hover:bg-[#F6F6F4] hover:text-[#141413]'
              }`}
            >
              <span className="text-[9px] font-semibold tracking-wide text-[#A6894E]">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="font-serif-display text-[15px] leading-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 border-t border-[#E5E5E0] hidden lg:block">
          <button
            type="button"
            onClick={() => void supabase.auth.signOut()}
            className="inline-flex items-center gap-2 text-xs text-[#5A5A56] hover:text-[#141413] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-5 md:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E0] pb-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
              <span className="text-[#A6894E]">N°{String(SIDEBAR_ITEMS.findIndex((i) => i.id === activeTab) + 1).padStart(2, '0')}</span> — Administración
            </p>
            <h2 className="mt-1 font-serif-display text-3xl font-medium leading-tight text-[#141413]">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => void loadAll()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#E5E5E0] text-xs cursor-pointer hover:border-[#141413]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>

        {toast && (
          <div role="status" className="px-4 py-3 bg-[#141413] text-white text-xs">
            {toast}
          </div>
        )}

        {(activeTab === 'dashboard' || activeTab === 'informes') && (
          <AdminReportsModule
            mode={activeTab}
            products={products}
            categories={categories}
            orders={orders}
            receipts={receipts}
          />
        )}

        {(activeTab === 'productos' || activeTab === 'inventario') && (
          <AdminProductsModule
            mode={activeTab}
            products={products}
            categories={categories}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}

        {(activeTab === 'pedidos' || activeTab === 'pagos' || activeTab === 'justificantes' || activeTab === 'clientes' || activeTab === 'envios') && (
          <AdminOrdersModule
            mode={activeTab}
            orders={orders}
            receipts={receipts}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}

        {(activeTab === 'categorias' ||
          activeTab === 'promociones' ||
          activeTab === 'resenas' ||
          activeTab === 'banco' ||
          activeTab === 'general' ||
          activeTab === 'administradores' ||
          activeTab === 'auditoria') && (
          <AdminSettingsModules
            section={activeTab}
            categories={categories}
            promotions={promotions}
            reviews={reviews}
            bankSettings={bankSettings}
            generalSettings={liveGeneral}
            admins={admins}
            auditLogs={auditLogs}
            notifications={notifications}
            newsletter={newsletter}
            onRefresh={loadAll}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}
