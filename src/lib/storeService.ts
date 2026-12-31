import {
  FUNCTIONS_BASE_URL,
  SUPABASE_ANON_KEY,
  clearAdminToken,
  getAccessToken,
  getAdminToken,
  supabase,
} from './supabase';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_PROMOTIONS } from '../data/catalog';
import { computeAvailability, DEFAULT_GENERAL_SETTINGS } from './commerce';
import type {
  AdminUserRecord,
  AuditLogRecord,
  BankSettings,
  Category,
  EmailNotificationRecord,
  GeneralSettings,
  NewsletterRecord,
  NotificationEvent,
  OrderItemRecord,
  OrderRecord,
  OrderTrackingRecord,
  PaymentStatus,
  Product,
  ProductSpec,
  Promotion,
  ReceiptSubmissionRecord,
  ReviewRecord,
  ShippingStatus,
} from '../types';

export function makeSafeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

// ── Error helper (replaces the Firestore-specific handler) ──

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export function handleStoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const message = error instanceof Error ? error.message : JSON.stringify(error);
  console.error('Supabase Error: ', JSON.stringify({ error: message, operationType, path }));
  throw new Error(message);
}

// ── Admin operations proxy (single-password session → admin-api Function) ──

async function adminApi<T>(op: string, payload: Record<string, unknown> = {}): Promise<T> {
  const token = getAdminToken();
  const resp = await fetch(`${FUNCTIONS_BASE_URL}/admin-api`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token ?? SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({ op, ...payload }),
  });
  if (!resp.ok) {
    if (resp.status === 401) clearAdminToken();
    const err = (await resp.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `admin-api ${op}: HTTP ${resp.status}`);
  }
  const json = (await resp.json()) as { data: T };
  return json.data;
}

type Row = Record<string, unknown>;

const asString = (v: unknown): string | undefined =>
  typeof v === 'string' && v.length > 0 ? v : undefined;
const asNumber = (v: unknown): number => {
  const n = typeof v === 'number' ? v : Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};
const asArray = <T,>(v: unknown): T[] | undefined => (Array.isArray(v) ? (v as T[]) : undefined);

// ── Row mappers (Postgres snake_case ↔ app camelCase) ──

function toCategory(row: Row): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    description: asString(row.description),
    imageUrl: asString(row.image_url),
    sortOrder: asNumber(row.sort_order),
    active: Boolean(row.active),
  };
}

function categoryToRow(cat: Category, id: string): Row {
  return {
    id,
    name: cat.name.trim(),
    slug: cat.slug.trim(),
    description: cat.description ?? null,
    image_url: cat.imageUrl ?? null,
    sort_order: Number(cat.sortOrder) || 0,
    active: Boolean(cat.active),
  };
}

function toProduct(row: Row): Product {
  return {
    id: String(row.id),
    sku: String(row.sku),
    name: String(row.name),
    brand: asString(row.brand),
    model: asString(row.model),
    categoryId: String(row.category_id),
    shortDescription: asString(row.short_description),
    longDescription: asString(row.long_description),
    price: asNumber(row.price),
    previousPrice: row.previous_price == null ? null : asNumber(row.previous_price),
    stock: asNumber(row.stock),
    weightKg: row.weight_kg == null ? undefined : asNumber(row.weight_kg),
    dimensions: asString(row.dimensions),
    availability: (row.availability as Product['availability']) || 'en_stock',
    published: Boolean(row.published),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    isOffer: Boolean(row.is_offer),
    imageUrl: String(row.image_url ?? ''),
    gallery: asArray<string>(row.gallery),
    specs: asArray<ProductSpec>(row.specs),
    relatedIds: asArray<string>(row.related_ids),
    rating: row.rating != null ? Number(row.rating) : undefined,
    reviewCount: row.review_count != null ? Number(row.review_count) : undefined,
    updatedAt: row.updated_at,
  };
}

function productToRow(product: Product, id: string): Row {
  const stock = Math.max(0, Math.round(Number(product.stock) || 0));
  const previousPrice =
    product.previousPrice == null || Number.isNaN(Number(product.previousPrice))
      ? null
      : Number(product.previousPrice);
  return {
    id,
    sku: String(product.sku).trim().toUpperCase(),
    name: String(product.name).trim(),
    brand: product.brand ?? null,
    model: product.model ?? null,
    category_id: product.categoryId,
    short_description: product.shortDescription ?? null,
    long_description: product.longDescription ?? null,
    price: Number(product.price),
    previous_price: previousPrice,
    stock,
    weight_kg: product.weightKg ?? null,
    dimensions: product.dimensions ?? null,
    availability: computeAvailability(stock),
    published: Boolean(product.published),
    featured: Boolean(product.featured),
    is_new: Boolean(product.isNew),
    is_offer: Boolean(product.isOffer),
    image_url: product.imageUrl,
    gallery: product.gallery ?? [],
    specs: product.specs ?? [],
    related_ids: product.relatedIds ?? [],
    rating: product.rating ?? null,
    review_count: product.reviewCount ?? null,
  };
}

function toPromotion(row: Row): Promotion {
  return {
    id: String(row.id),
    code: String(row.code),
    description: asString(row.description),
    discountType: (row.discount_type as Promotion['discountType']) || 'percent',
    discountValue: asNumber(row.discount_value),
    minSubtotal: asNumber(row.min_subtotal),
    active: Boolean(row.active),
    expiresAt: asString(row.expires_at),
  };
}

function promotionToRow(promo: Promotion, id: string): Row {
  return {
    id,
    code: promo.code.trim().toUpperCase(),
    description: promo.description ?? null,
    discount_type: promo.discountType,
    discount_value: Number(promo.discountValue) || 0,
    min_subtotal: Number(promo.minSubtotal) || 0,
    active: Boolean(promo.active),
    expires_at: promo.expiresAt ?? null,
  };
}

function toOrder(row: Row): OrderRecord {
  return {
    id: String(row.id),
    orderCode: String(row.order_code),
    idempotencyKey: String(row.idempotency_key),
    customerUid: asString(row.customer_uid),
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingCountry: String(row.shipping_country),
    shippingProvince: String(row.shipping_province),
    shippingCity: String(row.shipping_city),
    shippingPostalCode: String(row.shipping_postal_code),
    shippingAddress: String(row.shipping_address),
    shippingNotes: asString(row.shipping_notes),
    promoCode: asString(row.promo_code),
    items: (Array.isArray(row.items) ? row.items : []) as OrderItemRecord[],
    subtotal: asNumber(row.subtotal),
    shippingFee: asNumber(row.shipping_fee),
    discount: asNumber(row.discount),
    total: asNumber(row.total),
    paymentMethod: 'transferencia_bancaria',
    paymentStatus: row.payment_status as PaymentStatus,
    shippingStatus: row.shipping_status as ShippingStatus,
    trackingNumber: asString(row.tracking_number),
    internalNotes: asString(row.internal_notes),
    receiptUploaded: Boolean(row.receipt_uploaded),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toReceipt(row: Row): ReceiptSubmissionRecord {
  return {
    id: String(row.id),
    orderId: String(row.order_id),
    orderCode: String(row.order_code),
    storageKey: String(row.storage_key),
    originalFileName: String(row.original_file_name),
    mimeType: row.mime_type as ReceiptSubmissionRecord['mimeType'],
    fileSize: asNumber(row.file_size),
    transferDate: String(row.transfer_date),
    transferAmount: asNumber(row.transfer_amount),
    senderName: asString(row.sender_name),
    transferReference: String(row.transfer_reference),
    reviewStatus: row.review_status as ReceiptSubmissionRecord['reviewStatus'],
    adminComment: asString(row.admin_comment),
    createdAt: row.created_at,
  };
}

function toReview(row: Row): ReviewRecord {
  return {
    id: String(row.id),
    productId: String(row.product_id),
    authorName: String(row.author_name),
    rating: asNumber(row.rating),
    comment: String(row.comment),
    approved: Boolean(row.approved),
    createdAt: row.created_at,
  };
}

function toAdminUser(row: Row): AdminUserRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as AdminUserRecord['role'],
    active: Boolean(row.active),
    createdAt: row.created_at,
  };
}

function toAuditLog(row: Row): AuditLogRecord {
  return {
    id: String(row.id),
    actorEmail: String(row.actor_email),
    action: String(row.action),
    entityType: String(row.entity_type),
    entityId: String(row.entity_id),
    details: String(row.details ?? ''),
    createdAt: row.created_at,
  };
}

function toEmailNotification(row: Row): EmailNotificationRecord {
  return {
    id: String(row.id),
    orderCode: String(row.order_code),
    event: row.event as NotificationEvent,
    recipientEmail: String(row.recipient_email),
    subject: String(row.subject),
    status: row.status as EmailNotificationRecord['status'],
    createdAt: row.created_at,
  };
}

function toNewsletter(row: Row): NewsletterRecord {
  return {
    id: String(row.id),
    email: String(row.email),
    consent: Boolean(row.consent),
    createdAt: row.created_at,
  };
}

// ── Storefront reads ──

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  let query = supabase.from('categories').select('*').order('sort_order', { ascending: true }).limit(50);
  if (!includeInactive) query = query.eq('active', true);
  const { data, error } = await query;
  if (error) handleStoreError(error, OperationType.LIST, 'categories');
  return (data ?? []).map(toCategory);
}

export async function fetchProducts(includeUnpublished = false): Promise<Product[]> {
  let query = supabase.from('products').select('*').order('sku', { ascending: true }).limit(100);
  if (!includeUnpublished) query = query.eq('published', true);
  const { data, error } = await query;
  if (error) handleStoreError(error, OperationType.LIST, 'products');
  return (data ?? []).map(toProduct);
}

export async function fetchBankSettings(): Promise<BankSettings | null> {
  const { data, error } = await supabase
    .from('settings')
    .select('data')
    .eq('key', 'bank')
    .maybeSingle();
  if (error) handleStoreError(error, OperationType.GET, 'settings/bank');
  return data ? (data.data as BankSettings) : null;
}

export async function fetchGeneralSettings(): Promise<GeneralSettings> {
  const { data, error } = await supabase
    .from('settings')
    .select('data')
    .eq('key', 'general')
    .maybeSingle();
  if (error) handleStoreError(error, OperationType.GET, 'settings/general');
  return data
    ? { ...DEFAULT_GENERAL_SETTINGS, ...(data.data as Partial<GeneralSettings>) }
    : DEFAULT_GENERAL_SETTINGS;
}

export async function fetchPromotionByCode(code: string): Promise<Promotion | null> {
  const clean = code.trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,32}$/.test(clean)) return null;
  try {
    const { data, error } = await supabase
      .from('promotions')
      .select('*')
      .eq('code', clean)
      .maybeSingle();
    if (error || !data) return null;
    const promo = toPromotion(data);
    if (!promo.active) return null;
    if (promo.expiresAt && new Date(promo.expiresAt).getTime() < Date.now()) return null;
    return promo;
  } catch {
    // Missing/denied inactive promo returns null gracefully
    return null;
  }
}

export async function fetchApprovedReviews(productId: string): Promise<ReviewRecord[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('product_id', productId)
    .eq('approved', true)
    .order('created_at', { ascending: false })
    .limit(30);
  if (error) handleStoreError(error, OperationType.LIST, 'reviews');
  return (data ?? []).map(toReview);
}

// ── Guest writes ──

export async function submitReview(payload: {
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const id = makeSafeId('rev');
  const { error } = await supabase.from('reviews').insert({
    id,
    product_id: payload.productId,
    author_name: payload.authorName.trim().slice(0, 80),
    rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
    comment: payload.comment.trim().slice(0, 800),
    approved: false,
  });
  if (error) handleStoreError(error, OperationType.CREATE, `reviews/${id}`);
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  const id = makeSafeId('sub');
  const { error } = await supabase.from('newsletter').insert({
    id,
    email: clean,
    consent: true,
  });
  // 23505 = unique_violation: already subscribed — treat as success.
  if (error && error.code !== '23505') {
    handleStoreError(error, OperationType.CREATE, `newsletter/${id}`);
  }
}

export async function dispatchNotification(params: {
  orderCode: string;
  event: NotificationEvent;
  recipientEmail: string;
  subject: string;
  body: string;
}): Promise<void> {
  // The notify Edge Function validates, sends (SMTP) and logs the attempt in
  // email_notifications — the client no longer writes that table.
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
    };
    const token = getAdminToken() ?? (await getAccessToken());
    headers.Authorization = `Bearer ${token ?? SUPABASE_ANON_KEY}`;
    const resp = await fetch(`${FUNCTIONS_BASE_URL}/notify`, {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });
    if (!resp.ok) {
      console.error('Notification dispatch failed:', resp.status);
    }
  } catch (err) {
    console.error('Notification dispatch error:', err);
  }
}

export async function createOrderWithTracking(input: {
  orderCode: string;
  idempotencyKey: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingCountry: string;
  shippingProvince: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingAddress: string;
  shippingNotes?: string;
  promoCode?: string;
  items: OrderRecord['items'];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
}): Promise<{ orderId: string; orderCode: string; total: number }> {
  // Money values are recomputed server-side by the place_order RPC from the
  // catalog/promotions/settings tables — the client totals are only a hint.
  const { data, error } = await supabase.rpc('place_order', {
    payload: {
      orderCode: input.orderCode,
      idempotencyKey: input.idempotencyKey,
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      shippingCountry: input.shippingCountry,
      shippingProvince: input.shippingProvince,
      shippingCity: input.shippingCity,
      shippingPostalCode: input.shippingPostalCode,
      shippingAddress: input.shippingAddress,
      shippingNotes: input.shippingNotes,
      promoCode: input.promoCode,
      items: input.items,
    },
  });
  if (error) handleStoreError(error, OperationType.WRITE, 'orders (place_order)');

  const row = (Array.isArray(data) ? data[0] : data) as
    | { order_id: string; order_code: string; total: number }
    | null
    | undefined;
  if (!row) handleStoreError(new Error('place_order no devolvió pedido'), OperationType.WRITE, 'orders');

  const cleanEmail = input.customerEmail.trim().toLowerCase();
  void dispatchNotification({
    orderCode: row.order_code,
    event: 'pedido_creado',
    recipientEmail: cleanEmail,
    subject: `Pedido ${row.order_code} registrado en CASAVERA`,
    body: `Gracias por tu pedido ${row.order_code}. Importe total: ${Number(row.total).toFixed(2)} € (IVA incluido). Realiza la transferencia indicando ${row.order_code} en el concepto y sube tu justificante.`,
  });

  return { orderId: row.order_id, orderCode: row.order_code, total: Number(row.total) };
}

export async function lookupOrderTracking(orderCode: string): Promise<OrderTrackingRecord | null> {
  const clean = orderCode.trim().toUpperCase();
  if (!/^CV-[0-9A-Z-]{3,28}$/.test(clean)) return null;
  const { data, error } = await supabase.rpc('get_order_tracking', { p_code: clean });
  if (error) handleStoreError(error, OperationType.GET, `orderTracking/${clean}`);
  return (data as OrderTrackingRecord | null) ?? null;
}

export async function submitPaymentReceipt(input: {
  orderId: string;
  orderCode: string;
  recipientEmail?: string;
  file: File;
  maxSizeMb: number;
  transferDate: string;
  transferAmount: number;
  senderName?: string;
  transferReference: string;
}): Promise<void> {
  const formData = new FormData();
  formData.append('receipt', input.file);
  formData.append('orderCode', input.orderCode);
  formData.append('maxSizeMb', String(input.maxSizeMb));
  formData.append('transferDate', input.transferDate);
  formData.append('transferAmount', String(input.transferAmount));
  formData.append('transferReference', input.transferReference);
  if (input.senderName?.trim()) formData.append('senderName', input.senderName.trim());

  const headers: Record<string, string> = { apikey: SUPABASE_ANON_KEY };
  const token = await getAccessToken();
  headers.Authorization = `Bearer ${token ?? SUPABASE_ANON_KEY}`;

  const uploadRes = await fetch(`${FUNCTIONS_BASE_URL}/receipt-upload`, {
    method: 'POST',
    headers,
    body: formData,
  });

  if (!uploadRes.ok) {
    const err = (await uploadRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'No se pudo subir el archivo de justificante.');
  }

  // The Edge Function already inserted the receipt_submissions row and moved
  // order_tracking to 'justificante_recibido'.
  if (input.recipientEmail) {
    void dispatchNotification({
      orderCode: input.orderCode,
      event: 'justificante_recibido',
      recipientEmail: input.recipientEmail,
      subject: `Justificante recibido — Pedido ${input.orderCode}`,
      body: `Hemos recibido tu justificante de transferencia para el pedido ${input.orderCode}. Tu pago queda pendiente de verificación bancaria manual.`,
    });
  }
}

// ── Product image uploads (public 'product-images' Storage bucket) ──

const IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export function validateProductImage(file: File): string | null {
  if (!IMAGE_MIME_TYPES.includes(file.type)) {
    return 'Formato no admitido. Usa JPG, PNG o WEBP.';
  }
  if (file.size <= 0 || file.size > IMAGE_MAX_BYTES) {
    return 'La imagen supera el límite de 5 MB.';
  }
  return null;
}

export async function uploadProductImage(file: File): Promise<string> {
  const validationError = validateProductImage(file);
  if (validationError) throw new Error(validationError);

  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
  const objectPath = `${makeSafeId('img')}.${ext}`;

  const signed = await adminApi<{ signedUrl: string; publicUrl: string }>(
    'product-images.signed-url',
    { path: objectPath }
  );
  const uploadResp = await fetch(signed.signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type, 'x-upsert': 'false' },
    body: file,
  });
  if (!uploadResp.ok) {
    handleStoreError(
      new Error(`signed upload HTTP ${uploadResp.status}`),
      OperationType.WRITE,
      `product-images/${objectPath}`
    );
  }
  return signed.publicUrl;
}

export async function deleteProductImage(publicUrl: string): Promise<void> {
  const marker = '/product-images/';
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return;
  const objectPath = decodeURIComponent(publicUrl.slice(idx + marker.length));
  // Best-effort cleanup: an orphan file is harmless, never block the save.
  try {
    await adminApi('product-images.remove', { paths: [objectPath] });
  } catch {
    // ignore
  }
}

// ── Admin session helper ──

export async function fetchAdminMe(): Promise<AdminUserRecord | null> {
  if (!getAdminToken()) return null;
  try {
    await adminApi('session.ping');
    return {
      id: 'admin',
      email: 'admin@casavera.es',
      name: 'Administrador',
      role: 'superadmin',
      active: true,
    };
  } catch {
    return null;
  }
}

// ── Admin Operations ──

export async function writeAuditLog(action: string, entityType: string, entityId: string, details: string): Promise<void> {
  try {
    await adminApi('audit.write', {
      action: action.slice(0, 120),
      entityType: entityType.slice(0, 60),
      entityId: entityId.slice(0, 128),
      details: details.slice(0, 600),
    });
  } catch {
    // Audit write failures are logged silently without crashing the main mutation
  }
}

export async function seedCatalogIfAdmin(): Promise<{ categories: number; products: number; promotions: number }> {
  const categoryRows = INITIAL_CATEGORIES.map((cat) => categoryToRow(cat, cat.id));
  const productRows = INITIAL_PRODUCTS.map((prod) => productToRow(prod, prod.id));
  const promotionRows = INITIAL_PROMOTIONS.map((promo) => promotionToRow(promo, promo.id || promo.code));

  try {
    await adminApi('catalog.seed', {
      categories: categoryRows,
      products: productRows,
      promotions: promotionRows,
      settings: { ...DEFAULT_GENERAL_SETTINGS },
    });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, 'catalog/seed');
  }

  await writeAuditLog(
    'Inicialización de catálogo',
    'catalog',
    'seed-2027',
    `Sincronizadas ${INITIAL_CATEGORIES.length} categorías, ${INITIAL_PRODUCTS.length} productos y ${INITIAL_PROMOTIONS.length} promociones.`
  );
  return {
    categories: INITIAL_CATEGORIES.length,
    products: INITIAL_PRODUCTS.length,
    promotions: INITIAL_PROMOTIONS.length,
  };
}

export async function saveProduct(product: Product): Promise<void> {
  const id = product.id || makeSafeId('prod');
  try {
    await adminApi('products.upsert', { row: productToRow(product, id) });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, `products/${id}`);
  }
  await writeAuditLog('Guardar producto', 'product', id, `${product.sku} — ${product.name} (${product.price} €)`);
}

export async function deleteProduct(productId: string, label: string): Promise<void> {
  try {
    await adminApi('products.delete', { id: productId });
  } catch (error) {
    handleStoreError(error, OperationType.DELETE, `products/${productId}`);
  }
  await writeAuditLog('Eliminar producto', 'product', productId, label);
}

export async function saveCategory(cat: Category): Promise<void> {
  const id = cat.id || cat.slug;
  try {
    await adminApi('categories.upsert', { row: categoryToRow(cat, id) });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, `categories/${id}`);
  }
  await writeAuditLog('Guardar categoría', 'category', id, cat.name);
}

export async function deleteCategory(categoryId: string, label: string): Promise<void> {
  try {
    await adminApi('categories.delete', { id: categoryId });
  } catch (error) {
    handleStoreError(error, OperationType.DELETE, `categories/${categoryId}`);
  }
  await writeAuditLog('Eliminar categoría', 'category', categoryId, label);
}

export async function savePromotion(promo: Promotion): Promise<void> {
  const code = promo.code.trim().toUpperCase();
  const id = promo.id || code;
  try {
    await adminApi('promotions.upsert', { row: promotionToRow({ ...promo, code }, id) });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, `promotions/${code}`);
  }
  await writeAuditLog('Guardar promoción', 'promotion', code, `${promo.discountValue} (${promo.discountType})`);
}

export async function deletePromotion(code: string): Promise<void> {
  try {
    await adminApi('promotions.delete', { code });
  } catch (error) {
    handleStoreError(error, OperationType.DELETE, `promotions/${code}`);
  }
  await writeAuditLog('Eliminar promoción', 'promotion', code, code);
}

export async function saveBankSettings(settings: BankSettings): Promise<void> {
  try {
    await adminApi('settings.upsert', { key: 'bank', data: settings });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, 'settings/bank');
  }
  await writeAuditLog('Actualizar configuración bancaria', 'settings', 'bank', `Entidad: ${settings.bankName}`);
}

export async function saveGeneralSettings(settings: GeneralSettings): Promise<void> {
  try {
    await adminApi('settings.upsert', { key: 'general', data: settings });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, 'settings/general');
  }
  await writeAuditLog('Actualizar configuración general', 'settings', 'general', `Teléfono: ${settings.supportPhone}`);
}

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  try {
    const rows = await adminApi<Row[]>('orders.list');
    return rows.map(toOrder);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAdminReceipts(): Promise<ReceiptSubmissionRecord[]> {
  try {
    const rows = await adminApi<Row[]>('receipts.list');
    return rows.map(toReceipt);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'receiptSubmissions');
  }
}

export async function fetchAdminPromotions(): Promise<Promotion[]> {
  try {
    const rows = await adminApi<Row[]>('promotions.list');
    return rows.map(toPromotion);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'promotions');
  }
}

export async function fetchAdminReviews(): Promise<ReviewRecord[]> {
  try {
    const rows = await adminApi<Row[]>('reviews.list');
    return rows.map(toReview);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function fetchAdminNewsletter(): Promise<NewsletterRecord[]> {
  try {
    const rows = await adminApi<Row[]>('newsletter.list');
    return rows.map(toNewsletter);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'newsletter');
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  try {
    const rows = await adminApi<Row[]>('admins.list');
    return rows.map(toAdminUser);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'admins');
  }
}

export async function fetchAuditLogs(): Promise<AuditLogRecord[]> {
  try {
    const rows = await adminApi<Row[]>('audit.list');
    return rows.map(toAuditLog);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function fetchEmailNotifications(): Promise<EmailNotificationRecord[]> {
  try {
    const rows = await adminApi<Row[]>('notifications.list');
    return rows.map(toEmailNotification);
  } catch (error) {
    handleStoreError(error, OperationType.LIST, 'emailNotifications');
  }
}

export async function updateOrderStatusAdmin(params: {
  order: OrderRecord;
  paymentStatus: PaymentStatus;
  shippingStatus: ShippingStatus;
  trackingNumber?: string;
  internalNotes?: string;
  deductStock?: boolean;
  receiptId?: string;
  adminComment?: string;
}): Promise<void> {
  const { order, paymentStatus, shippingStatus, trackingNumber, internalNotes, deductStock, receiptId, adminComment } = params;

  // Admin lifecycle transition via the admin-api Edge Function
  // (server-side service role: order + tracking + receipt + stock + audit).
  try {
    await adminApi('orders.updateStatus', {
      orderId: order.id,
      paymentStatus,
      shippingStatus,
      trackingNumber: trackingNumber ?? '',
      internalNotes: internalNotes ?? '',
      receiptId: receiptId ?? '',
      adminComment: adminComment ?? '',
      deductStock: Boolean(deductStock),
    });
  } catch (error) {
    handleStoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }

  // Trigger the appropriate lifecycle email notification (the audit entry is
  // written by the RPC itself).
  let event: NotificationEvent | null = null;
  let subject = '';
  let body = '';
  if (paymentStatus === 'pago_confirmado' && order.paymentStatus !== 'pago_confirmado') {
    event = 'pago_confirmado';
    subject = `Pago confirmado — Pedido ${order.orderCode}`;
    body = `Hemos verificado el abono en nuestra cuenta bancaria para tu pedido ${order.orderCode}. Iniciamos la preparación de tu envío.`;
  } else if (paymentStatus === 'pago_rechazado' && order.paymentStatus !== 'pago_rechazado') {
    event = 'pago_rechazado';
    subject = `Incidencia en el pago — Pedido ${order.orderCode}`;
    body = `No hemos podido validar el abono del pedido ${order.orderCode}.${adminComment ? ` Motivo: ${adminComment}` : ''} Ponte en contacto con nosotros en +34 742 08 48 22.`;
  } else if (shippingStatus === 'preparando' && order.shippingStatus !== 'preparando') {
    event = 'pedido_preparado';
    subject = `Pedido preparado — ${order.orderCode}`;
    body = `Tu pedido ${order.orderCode} ya está preparado en nuestro almacén para recogida del transportista.`;
  } else if (shippingStatus === 'enviado' && order.shippingStatus !== 'enviado') {
    event = 'pedido_enviado';
    subject = `Pedido enviado — ${order.orderCode}`;
    body = `Tu pedido ${order.orderCode} ha salido hacia tu dirección.${trackingNumber ? ` Número de seguimiento: ${trackingNumber}` : ''}`;
  } else if (shippingStatus === 'entregado' && order.shippingStatus !== 'entregado') {
    event = 'pedido_entregado';
    subject = `Pedido entregado — ${order.orderCode}`;
    body = `Confirmamos la entrega de tu pedido ${order.orderCode}. Gracias por confiar en CASAVERA.`;
  } else if (shippingStatus === 'cancelado' && order.shippingStatus !== 'cancelado') {
    event = 'pedido_cancelado';
    subject = `Pedido cancelado — ${order.orderCode}`;
    body = `Tu pedido ${order.orderCode} ha sido cancelado. Si tienes dudas llámanos al +34 742 08 48 22.`;
  }

  if (event) {
    void dispatchNotification({
      orderCode: order.orderCode,
      event,
      recipientEmail: order.customerEmail,
      subject,
      body,
    });
  }
}

export async function moderateReview(reviewId: string, approved: boolean): Promise<void> {
  try {
    await adminApi('reviews.moderate', { id: reviewId, approved });
  } catch (error) {
    handleStoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
  }
  await writeAuditLog('Moderar reseña', 'review', reviewId, approved ? 'Aprobada' : 'Ocultada');
}

export async function deleteReview(reviewId: string): Promise<void> {
  try {
    await adminApi('reviews.delete', { id: reviewId });
  } catch (error) {
    handleStoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
  await writeAuditLog('Eliminar reseña', 'review', reviewId, reviewId);
}

export async function saveAdminUser(adminId: string, payload: Omit<AdminUserRecord, 'id'>): Promise<void> {
  try {
    await adminApi('admins.upsert', {
      row: {
        id: adminId,
        email: payload.email.trim().toLowerCase(),
        name: payload.name.trim(),
        role: payload.role,
        active: payload.active,
      },
    });
  } catch (error) {
    handleStoreError(error, OperationType.WRITE, `admins/${adminId}`);
  }
  await writeAuditLog('Guardar administrador', 'admin', adminId, `${payload.email} (${payload.role})`);
}
