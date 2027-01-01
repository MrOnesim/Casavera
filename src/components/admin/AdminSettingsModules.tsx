import { useState, type FormEvent } from 'react';
import { isPromotionExpired, isValidIbanFormat } from '../../lib/commerce';
import {
  deleteCategory,
  deletePromotion,
  deleteReview,
  moderateReview,
  saveAdminUser,
  saveBankSettings,
  saveCategory,
  saveGeneralSettings,
  savePromotion,
} from '../../lib/storeService';
import type {
  AdminUserRecord,
  AuditLogRecord,
  BankSettings,
  Category,
  EmailNotificationRecord,
  GeneralSettings,
  NewsletterRecord,
  Promotion,
  ReviewRecord,
} from '../../types';

interface AdminSettingsProps {
  section:
    | 'categorias'
    | 'promociones'
    | 'resenas'
    | 'banco'
    | 'general'
    | 'administradores'
    | 'auditoria';
  categories: Category[];
  promotions: Promotion[];
  reviews: ReviewRecord[];
  bankSettings: BankSettings | null;
  generalSettings: GeneralSettings;
  admins: AdminUserRecord[];
  auditLogs: AuditLogRecord[];
  notifications: EmailNotificationRecord[];
  newsletter: NewsletterRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminSettingsModules({
  section,
  categories,
  promotions,
  reviews,
  bankSettings,
  generalSettings,
  admins,
  auditLogs,
  notifications,
  newsletter,
  onRefresh,
  onNotify,
}: AdminSettingsProps) {
  // Bank form (never hardcoded IBAN)
  const [bankForm, setBankForm] = useState<BankSettings>(
    bankSettings || {
      accountHolder: '',
      iban: '',
      bankName: '',
      conceptPrefix: '',
      instructions: 'Realiza la transferencia bancaria indicando el código de pedido exacto en el concepto y sube tu justificante en el formulario.',
    }
  );

  // General form
  const [genForm, setGenForm] = useState<GeneralSettings>(generalSettings);

  // Category form
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');

  // Promo form
  const [promoCode, setPromoCode] = useState('');
  const [promoValue, setPromoValue] = useState('10');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoMin, setPromoMin] = useState('100');
  const [promoExpiresAt, setPromoExpiresAt] = useState('');

  // Admin form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'admin' | 'operaciones'>('operaciones');

  const handleSaveBank = async (e: FormEvent) => {
    e.preventDefault();
    if (!bankForm.accountHolder.trim() || !bankForm.bankName.trim()) {
      onNotify('Completa titular y entidad bancaria.');
      return;
    }
    if (!isValidIbanFormat(bankForm.iban)) {
      onNotify('Introduce un IBAN válido (ej. ES seguido de 22 dígitos).');
      return;
    }
    await saveBankSettings({
      ...bankForm,
      iban: bankForm.iban.trim().toUpperCase(),
    });
    await onRefresh();
    onNotify('Configuración bancaria guardada en Firestore.');
  };

  const handleSaveGeneral = async (e: FormEvent) => {
    e.preventDefault();
    await saveGeneralSettings({
      ...genForm,
      maxReceiptSizeMb: Math.min(10, Math.max(1, Number(genForm.maxReceiptSizeMb))),
      shippingFee: Math.max(0, Number(genForm.shippingFee)),
      freeShippingThreshold: Math.max(0, Number(genForm.freeShippingThreshold)),
      vatRate: Math.max(0, Number(genForm.vatRate)),
    });
    await onRefresh();
    onNotify('Configuración general actualizada.');
  };

  if (section === 'banco') {
    return (
      <form onSubmit={handleSaveBank} className="max-w-xl space-y-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
            <span className="text-gold-text">—</span> Banco
          </p>
          <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Configuración bancaria</h2>
          <p className="text-xs text-[#5A5A56] mt-0.5">
            Estos datos se muestran en el checkout y nunca se escriben en el código fuente.
          </p>
        </div>
        <div className="space-y-3 border border-[#E5E5E0] bg-white p-6 text-xs">
          <div>
            <label className="block mb-1 text-[#5A5A56]">Titular de la cuenta *</label>
            <input
              value={bankForm.accountHolder}
              onChange={(e) => setBankForm({ ...bankForm, accountHolder: e.target.value })}
              placeholder="Razón social o titular"
              className="w-full px-3 py-2 border border-[#E5E5E0] text-sm"
            />
          </div>
          <div>
            <label className="block mb-1 text-[#5A5A56]">IBAN *</label>
            <input
              value={bankForm.iban}
              onChange={(e) => setBankForm({ ...bankForm, iban: e.target.value })}
              placeholder="ES00 0000 0000 0000 0000 0000"
              className="w-full px-3 py-2 border border-[#E5E5E0] text-sm font-mono"
            />
          </div>
          <div>
            <label className="block mb-1 text-[#5A5A56]">Entidad bancaria *</label>
            <input
              value={bankForm.bankName}
              onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E0] text-sm"
            />
          </div>
          <div>
            <label className="block mb-1 text-[#5A5A56]">Prefijo de concepto (opcional)</label>
            <input
              value={bankForm.conceptPrefix || ''}
              onChange={(e) => setBankForm({ ...bankForm, conceptPrefix: e.target.value })}
              placeholder="Ej. Pedido"
              className="w-full px-3 py-2 border border-[#E5E5E0] text-sm"
            />
          </div>
          <div>
            <label className="block mb-1 text-[#5A5A56]">Instrucciones de pago *</label>
            <textarea
              rows={3}
              value={bankForm.instructions}
              onChange={(e) => setBankForm({ ...bankForm, instructions: e.target.value })}
              className="w-full px-3 py-2 border border-[#E5E5E0] text-sm"
            />
          </div>
          <button type="submit" className="px-6 py-2.5 bg-[#141413] text-white font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
            Guardar datos bancarios
          </button>
        </div>
      </form>
    );
  }

  if (section === 'general') {
    return (
      <form onSubmit={handleSaveGeneral} className="max-w-xl space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> General
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Configuración general</h2>
        <div className="space-y-3 border border-[#E5E5E0] bg-white p-6 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block mb-1 text-[#5A5A56]">Nombre comercial</label>
              <input value={genForm.storeName} onChange={(e) => setGenForm({ ...genForm, storeName: e.target.value })} className="w-full px-3 py-2 border border-[#E5E5E0]" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Teléfono de atención</label>
              <input value={genForm.supportPhone} onChange={(e) => setGenForm({ ...genForm, supportPhone: e.target.value })} className="w-full px-3 py-2 border border-[#E5E5E0] font-mono" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Correo de atención</label>
              <input value={genForm.supportEmail} onChange={(e) => setGenForm({ ...genForm, supportEmail: e.target.value })} className="w-full px-3 py-2 border border-[#E5E5E0]" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Tamaño máx. justificante (MB)</label>
              <input type="number" min={1} max={10} value={genForm.maxReceiptSizeMb} onChange={(e) => setGenForm({ ...genForm, maxReceiptSizeMb: Number(e.target.value) })} className="w-full px-3 py-2 border border-[#E5E5E0] tabular-nums" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Coste envío estándar (€)</label>
              <input type="number" step="0.1" value={genForm.shippingFee} onChange={(e) => setGenForm({ ...genForm, shippingFee: Number(e.target.value) })} className="w-full px-3 py-2 border border-[#E5E5E0] tabular-nums" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Envío gratis desde (€)</label>
              <input type="number" value={genForm.freeShippingThreshold} onChange={(e) => setGenForm({ ...genForm, freeShippingThreshold: Number(e.target.value) })} className="w-full px-3 py-2 border border-[#E5E5E0] tabular-nums" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">IVA aplicable (%)</label>
              <input type="number" value={genForm.vatRate} onChange={(e) => setGenForm({ ...genForm, vatRate: Number(e.target.value) })} className="w-full px-3 py-2 border border-[#E5E5E0] tabular-nums" />
            </div>
            <div>
              <label className="block mb-1 text-[#5A5A56]">Periodo comercial</label>
              <input value={genForm.campaignPeriod || ''} onChange={(e) => setGenForm({ ...genForm, campaignPeriod: e.target.value })} className="w-full px-3 py-2 border border-[#E5E5E0]" />
            </div>
            <div className="md:col-span-2">
              <label className="block mb-1 text-[#5A5A56]">Dirección del almacén / domicilio social</label>
              <input
                value={genForm.companyAddress || ''}
                onChange={(e) => setGenForm({ ...genForm, companyAddress: e.target.value })}
                placeholder="Calle, número, código postal, ciudad, España"
                className="w-full px-3 py-2 border border-[#E5E5E0]"
              />
              <p className="mt-1 text-[11px] text-[#5A5A56]">
                Se muestra en el pie de página, la página de contacto y el aviso legal.
              </p>
            </div>
          </div>
          <button type="submit" className="px-6 py-2.5 bg-[#141413] text-white font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">
            Guardar configuración
          </button>
        </div>
      </form>
    );
  }

  if (section === 'categorias') {
    return (
      <div className="space-y-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Categorías
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Gestión de categorías</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!catName.trim() || !catSlug.trim()) return;
            const slug = catSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
            await saveCategory({ id: slug, name: catName.trim(), slug, sortOrder: categories.length + 1, active: true });
            setCatName('');
            setCatSlug('');
            await onRefresh();
            onNotify('Categoría guardada.');
          }}
          className="flex flex-wrap gap-2 text-xs"
        >
          <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Nombre" className="px-3 py-2 border border-[#E5E5E0] bg-white" />
          <input value={catSlug} onChange={(e) => setCatSlug(e.target.value)} placeholder="slug-url" className="px-3 py-2 border border-[#E5E5E0] bg-white font-mono" />
          <button type="submit" className="px-4 py-2 bg-[#141413] text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Añadir categoría</button>
        </form>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs">
          {categories.map((c) => (
            <div key={c.id} className="px-4 py-3 flex justify-between items-center">
              <div>
                <p className="font-medium text-[#141413]">{c.name}</p>
                <p className="font-mono text-[#5A5A56]">{c.slug}</p>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={async () => {
                    await saveCategory({ ...c, active: !c.active });
                    await onRefresh();
                    onNotify(`Categoría ${c.name} ${c.active ? 'ocultada' : 'activada'}.`);
                  }}
                  className="underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  {c.active ? 'Ocultar' : 'Activar'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`¿Eliminar la categoría "${c.name}"? Los productos asociados deberán reasignarse.`)) return;
                    try {
                      await deleteCategory(c.id, c.name);
                      await onRefresh();
                      onNotify(`Categoría ${c.name} eliminada.`);
                    } catch {
                      onNotify('No se pudo eliminar la categoría.');
                    }
                  }}
                  className="text-[#B91C1C] underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'promociones') {
    return (
      <div className="space-y-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Promociones
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Gestión de promociones</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const code = promoCode.trim().toUpperCase();
            const value = Number(promoValue);
            const minSubtotal = Number(promoMin);
            if (!/^[A-Z0-9-]{3,32}$/.test(code)) {
              onNotify('El código debe tener entre 3 y 32 caracteres: letras, números o guiones.');
              return;
            }
            if (!Number.isFinite(value) || value <= 0 || (promoType === 'percent' && value > 100)) {
              onNotify(promoType === 'percent' ? 'El descuento debe estar entre 1 y 100 %.' : 'El descuento fijo debe ser mayor que 0 €.');
              return;
            }
            if (!Number.isFinite(minSubtotal) || minSubtotal < 0) {
              onNotify('El subtotal mínimo debe ser 0 € o superior.');
              return;
            }
            if (promoExpiresAt && isPromotionExpired(promoExpiresAt)) {
              onNotify('La fecha de vencimiento debe ser hoy o una fecha futura.');
              return;
            }
            await savePromotion({
              id: code,
              code,
              discountType: promoType,
              discountValue: value,
              minSubtotal,
              active: promotions.find((promotion) => promotion.code === code)?.active ?? true,
              description: `Descuento ${promoValue}${promoType === 'percent' ? '%' : ' €'} desde ${promoMin} €`,
              expiresAt: promoExpiresAt || undefined,
            });
            setPromoCode('');
            setPromoExpiresAt('');
            await onRefresh();
            onNotify(`Código ${code} guardado.`);
          }}
          className="flex flex-wrap gap-2 text-xs"
        >
          <input value={promoCode} onChange={(e) => setPromoCode(e.target.value)} placeholder="CÓDIGO" className="px-3 py-2 border border-[#E5E5E0] bg-white font-mono uppercase" />
          <select value={promoType} onChange={(e) => setPromoType(e.target.value as 'percent' | 'fixed')} className="px-3 py-2 border border-[#E5E5E0] bg-white">
            <option value="percent">Porcentaje (%)</option>
            <option value="fixed">Importe fijo (€)</option>
          </select>
          <input type="number" value={promoValue} onChange={(e) => setPromoValue(e.target.value)} className="w-24 px-3 py-2 border border-[#E5E5E0] bg-white tabular-nums" />
          <input type="number" value={promoMin} onChange={(e) => setPromoMin(e.target.value)} placeholder="Mín. €" className="w-24 px-3 py-2 border border-[#E5E5E0] bg-white tabular-nums" />
          <label className="inline-flex items-center gap-2 text-[#5A5A56]">
            Vence
            <input type="date" value={promoExpiresAt} onChange={(e) => setPromoExpiresAt(e.target.value)} className="px-3 py-2 border border-[#E5E5E0] bg-white" />
          </label>
          <button type="submit" className="px-4 py-2 bg-[#141413] text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Guardar código</button>
        </form>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs">
          {promotions.map((pr) => (
            <div key={pr.code} className="px-4 py-3 flex justify-between items-center gap-4">
              <div>
                <p className="font-mono font-semibold text-[#141413]">{pr.code}</p>
                <p className="text-[#5A5A56]">{pr.description || `${pr.discountValue} (${pr.discountType})`}</p>
                <p className="mt-1 text-[10px] text-[#5A5A56]">
                  {pr.active ? 'Activo' : 'Inactivo'}
                  {pr.expiresAt ? ` · Vence ${pr.expiresAt}` : ' · Sin vencimiento'}
                  {isPromotionExpired(pr.expiresAt) ? ' · Caducado' : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setPromoCode(pr.code);
                        setPromoValue(String(pr.discountValue));
                        setPromoType(pr.discountType);
                        setPromoMin(String(pr.minSubtotal));
                        setPromoExpiresAt(pr.expiresAt || '');
                      }}
                      className="underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                    >
                      Editar
                    </button>
                <button
                  type="button"
                  onClick={async () => {
                    await savePromotion({ ...pr, active: !pr.active });
                    await onRefresh();
                    onNotify(`Código ${pr.code} ${pr.active ? 'desactivado' : 'activado'}.`);
                  }}
                  className="underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  {pr.active ? 'Desactivar' : 'Activar'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deletePromotion(pr.code);
                    await onRefresh();
                    onNotify(`Código ${pr.code} eliminado.`);
                  }}
                  className="text-[#B91C1C] underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === 'resenas') {
    return (
      <div className="space-y-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Reseñas
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Moderación de reseñas</h2>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs">
          {reviews.map((r) => (
            <div key={r.id} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-medium text-[#141413]">{r.authorName} · {r.rating}/5 · <span className="font-mono text-[#5A5A56]">{r.productId}</span></p>
                <p className="text-[#5A5A56] mt-0.5">{r.comment}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    await moderateReview(r.id, !r.approved);
                    await onRefresh();
                    onNotify('Estado de reseña actualizado.');
                  }}
                  className="underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  {r.approved ? 'Ocultar' : 'Aprobar'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteReview(r.id);
                    await onRefresh();
                    onNotify('Reseña eliminada.');
                  }}
                  className="text-[#B91C1C] underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]"
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
          {reviews.length === 0 && <p className="p-8 text-center text-[#5A5A56]">No hay reseñas pendientes ni publicadas.</p>}
        </div>
      </div>
    );
  }

  if (section === 'administradores') {
    return (
      <div className="space-y-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Administradores
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Gestión de administradores</h2>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
            await saveAdminUser(newAdminUid.trim(), {
              email: newAdminEmail.trim().toLowerCase(),
              name: newAdminName.trim() || 'Administrador',
              role: newAdminRole,
              active: true,
            });
            setNewAdminUid('');
            setNewAdminEmail('');
            setNewAdminName('');
            await onRefresh();
            onNotify('Administrador autorizado.');
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
        >
          <input value={newAdminUid} onChange={(e) => setNewAdminUid(e.target.value)} placeholder="UID del usuario (Auth)" className="px-3 py-2 border border-[#E5E5E0] bg-white font-mono" />
          <input value={newAdminEmail} onChange={(e) => setNewAdminEmail(e.target.value)} placeholder="correo@casavera.es" className="px-3 py-2 border border-[#E5E5E0] bg-white" />
          <input value={newAdminName} onChange={(e) => setNewAdminName(e.target.value)} placeholder="Nombre" className="px-3 py-2 border border-[#E5E5E0] bg-white" />
          <div className="flex gap-2">
            <select value={newAdminRole} onChange={(e) => setNewAdminRole(e.target.value as 'admin' | 'operaciones')} className="px-3 py-2 border border-[#E5E5E0] bg-white flex-1">
              <option value="operaciones">Operaciones</option>
              <option value="admin">Admin</option>
            </select>
            <button type="submit" className="px-4 py-2 bg-[#141413] text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A6894E]">Añadir</button>
          </div>
        </form>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs">
          {admins.map((a) => (
            <div key={a.id} className="px-4 py-3 flex justify-between">
              <span>{a.name} · {a.email}</span>
              <span>{a.role}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#876E3A]">
          <span className="text-gold-text">—</span> Auditoría
        </p>
        <h2 className="font-serif-display text-3xl font-medium leading-tight text-[#141413]">Registro de auditoría</h2>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs max-h-72 overflow-y-auto">
          {auditLogs.map((log) => (
            <div key={log.id} className="px-4 py-2.5 flex justify-between gap-4">
              <div>
                <p className="font-medium text-[#141413]">{log.action} · <span className="font-mono text-[#5A5A56]">{log.entityId}</span></p>
                <p className="text-[#5A5A56]">{log.details}</p>
              </div>
              <span className="text-[#5A5A56] shrink-0">{log.actorEmail}</span>
            </div>
          ))}
          {auditLogs.length === 0 && <p className="p-6 text-center text-[#5A5A56]">Sin operaciones registradas aún.</p>}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-serif-display text-xl font-medium text-[#141413]">Notificaciones de correo</h3>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs max-h-60 overflow-y-auto">
          {notifications.map((n) => (
            <div key={n.id} className="px-4 py-2.5 flex justify-between gap-4">
              <span><strong className="font-mono">{n.orderCode}</strong> · {n.subject} → {n.recipientEmail}</span>
              <span className="text-[#5A5A56]">{n.status}</span>
            </div>
          ))}
          {notifications.length === 0 && <p className="p-6 text-center text-[#5A5A56]">Sin notificaciones emitidas.</p>}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-serif-display text-xl font-medium text-[#141413]">Suscriptores al boletín ({newsletter.length})</h3>
        <div className="border border-[#E5E5E0] bg-white divide-y divide-[#F1F1EE] text-xs max-h-48 overflow-y-auto">
          {newsletter.map((s) => (
            <div key={s.id} className="px-4 py-2">{s.email}</div>
          ))}
          {newsletter.length === 0 && <p className="p-6 text-center text-[#5A5A56]">Aún no hay suscriptores.</p>}
        </div>
      </div>
    </div>
  );
}
