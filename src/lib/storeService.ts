import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
  where,
  writeBatch,
  increment,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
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
  OrderRecord,
  OrderTrackingRecord,
  PaymentStatus,
  Product,
  Promotion,
  ReceiptSubmissionRecord,
  ReviewRecord,
  ShippingStatus,
} from '../types';

export function makeSafeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function fetchCategories(includeInactive = false): Promise<Category[]> {
  try {
    const q = includeInactive
      ? query(collection(db, 'categories'), orderBy('sortOrder'), limit(50))
      : query(collection(db, 'categories'), where('active', '==', true), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) }));
    return items.sort((a, b) => a.sortOrder - b.sortOrder);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchProducts(includeUnpublished = false): Promise<Product[]> {
  try {
    const q = includeUnpublished
      ? query(collection(db, 'products'), limit(100))
      : query(collection(db, 'products'), where('published', '==', true), limit(100));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }));
    return items.sort((a, b) => a.sku.localeCompare(b.sku));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function fetchBankSettings(): Promise<BankSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'bank'));
    return snap.exists() ? (snap.data() as BankSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/bank');
  }
}

export async function fetchGeneralSettings(): Promise<GeneralSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'general'));
    return snap.exists() ? { ...DEFAULT_GENERAL_SETTINGS, ...(snap.data() as Partial<GeneralSettings>) } : DEFAULT_GENERAL_SETTINGS;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'settings/general');
  }
}

export async function fetchPromotionByCode(code: string): Promise<Promotion | null> {
  const clean = code.trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,32}$/.test(clean)) return null;
  try {
    const snap = await getDoc(doc(db, 'promotions', clean));
    if (!snap.exists()) return null;
    const data = snap.data() as Omit<Promotion, 'id'>;
    if (!data.active) return null;
    if (data.expiresAt && new Date(data.expiresAt).getTime() < Date.now()) return null;
    return { id: snap.id, ...data };
  } catch (error) {
    // Missing/denied inactive promo returns null gracefully
    return null;
  }
}

export async function fetchApprovedReviews(productId: string): Promise<ReviewRecord[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('productId', '==', productId),
      where('approved', '==', true),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function submitReview(payload: {
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
}): Promise<void> {
  const id = makeSafeId('rev');
  try {
    await setDoc(doc(db, 'reviews', id), {
      productId: payload.productId,
      authorName: payload.authorName.trim().slice(0, 80),
      rating: Math.min(5, Math.max(1, Math.round(payload.rating))),
      comment: payload.comment.trim().slice(0, 800),
      approved: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
  }
}

export async function subscribeNewsletter(email: string): Promise<void> {
  const clean = email.trim().toLowerCase();
  const id = makeSafeId('sub');
  try {
    await setDoc(doc(db, 'newsletter', id), {
      email: clean,
      consent: true,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `newsletter/${id}`);
  }
}

export async function dispatchNotification(params: {
  orderCode: string;
  event: NotificationEvent;
  recipientEmail: string;
  subject: string;
  body: string;
}): Promise<void> {
  let status: 'enviado' | 'registrado' | 'error' = 'registrado';
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      headers.Authorization = `Bearer ${token}`;
    }
    const resp = await fetch('/api/notifications/send', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });
    if (resp.ok) {
      const json = (await resp.json()) as { status?: string };
      status = json.status === 'enviado' ? 'enviado' : 'registrado';
    } else {
      status = 'error';
    }
  } catch {
    status = 'error';
  }

  const notifId = makeSafeId('ntf');
  try {
    await setDoc(doc(db, 'emailNotifications', notifId), {
      orderCode: params.orderCode,
      event: params.event,
      recipientEmail: params.recipientEmail,
      subject: params.subject.slice(0, 200),
      status,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking log write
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
}): Promise<{ orderId: string; orderCode: string }> {
  const orderId = makeSafeId('ord');
  const cleanEmail = input.customerEmail.trim().toLowerCase();
  const baseOrder: Record<string, unknown> = {
    orderCode: input.orderCode,
    idempotencyKey: input.idempotencyKey,
    customerName: input.customerName.trim(),
    customerEmail: cleanEmail,
    customerPhone: input.customerPhone.trim(),
    shippingCountry: input.shippingCountry.trim(),
    shippingProvince: input.shippingProvince.trim(),
    shippingCity: input.shippingCity.trim(),
    shippingPostalCode: input.shippingPostalCode.trim(),
    shippingAddress: input.shippingAddress.trim(),
    items: input.items,
    subtotal: input.subtotal,
    shippingFee: input.shippingFee,
    discount: input.discount,
    total: input.total,
    paymentMethod: 'transferencia_bancaria',
    paymentStatus: 'pendiente_de_pago',
    shippingStatus: 'pendiente',
    receiptUploaded: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (auth.currentUser?.emailVerified) {
    baseOrder.customerUid = auth.currentUser.uid;
  }
  if (input.shippingNotes?.trim()) {
    baseOrder.shippingNotes = input.shippingNotes.trim().slice(0, 400);
  }
  if (input.promoCode?.trim()) {
    baseOrder.promoCode = input.promoCode.trim().toUpperCase().slice(0, 32);
  }

  const trackingPayload = {
    orderCode: input.orderCode,
    orderId,
    itemsSummary: input.items.map((i) => ({
      name: i.name,
      quantity: i.quantity,
      price: i.price,
    })),
    total: input.total,
    paymentStatus: 'pendiente_de_pago',
    shippingStatus: 'pendiente',
    receiptUploaded: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'orders', orderId), baseOrder);
    batch.set(doc(db, 'orderTracking', input.orderCode), trackingPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }

  void dispatchNotification({
    orderCode: input.orderCode,
    event: 'pedido_creado',
    recipientEmail: cleanEmail,
    subject: `Pedido ${input.orderCode} registrado en CASAVERA`,
    body: `Gracias por tu pedido ${input.orderCode}. Importe total: ${input.total.toFixed(2)} € (IVA incluido). Realiza la transferencia indicando ${input.orderCode} en el concepto y sube tu justificante.`,
  });

  return { orderId, orderCode: input.orderCode };
}

export async function lookupOrderTracking(orderCode: string): Promise<OrderTrackingRecord | null> {
  const clean = orderCode.trim().toUpperCase();
  if (!/^CV-[0-9A-Z-]{3,28}$/.test(clean)) return null;
  try {
    const snap = await getDoc(doc(db, 'orderTracking', clean));
    return snap.exists() ? (snap.data() as OrderTrackingRecord) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `orderTracking/${clean}`);
  }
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

  const uploadRes = await fetch('/api/receipts/upload', {
    method: 'POST',
    body: formData,
  });

  if (!uploadRes.ok) {
    const err = (await uploadRes.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'No se pudo subir el archivo de justificante.');
  }

  const uploaded = (await uploadRes.json()) as {
    storageKey: string;
    originalFileName: string;
    mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
    fileSize: number;
  };

  const receiptId = makeSafeId('rcp');
  const payload: Record<string, unknown> = {
    orderId: input.orderId,
    orderCode: input.orderCode,
    storageKey: uploaded.storageKey,
    originalFileName: uploaded.originalFileName,
    mimeType: uploaded.mimeType,
    fileSize: uploaded.fileSize,
    transferDate: input.transferDate,
    transferAmount: input.transferAmount,
    transferReference: input.transferReference.trim().slice(0, 120),
    reviewStatus: 'justificante_recibido',
    createdAt: serverTimestamp(),
  };
  if (input.senderName?.trim()) {
    payload.senderName = input.senderName.trim().slice(0, 120);
  }

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'receiptSubmissions', receiptId), payload);
    batch.update(doc(db, 'orderTracking', input.orderCode), {
      paymentStatus: 'justificante_recibido',
      receiptUploaded: true,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `receiptSubmissions/${receiptId}`);
  }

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

// ── Admin Operations ──

export async function writeAuditLog(action: string, entityType: string, entityId: string, details: string): Promise<void> {
  const actorEmail = auth.currentUser?.email || 'sistema@casavera.es';
  const id = makeSafeId('aud');
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      actorEmail,
      action: action.slice(0, 120),
      entityType: entityType.slice(0, 60),
      entityId: entityId.slice(0, 128),
      details: details.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Audit write failures are logged silently without crashing the main mutation
  }
}

export async function seedCatalogIfAdmin(): Promise<{ categories: number; products: number; promotions: number }> {
  const batch = writeBatch(db);
  for (const cat of INITIAL_CATEGORIES) {
    const { id, ...rest } = cat;
    batch.set(doc(db, 'categories', id), rest, { merge: true });
  }
  for (const prod of INITIAL_PRODUCTS) {
    const { id, ...rest } = prod;
    batch.set(doc(db, 'products', id), { ...rest, updatedAt: serverTimestamp() }, { merge: true });
  }
  for (const promo of INITIAL_PROMOTIONS) {
    const { id, ...rest } = promo;
    batch.set(doc(db, 'promotions', id), rest, { merge: true });
  }
  batch.set(
    doc(db, 'settings', 'general'),
    { ...DEFAULT_GENERAL_SETTINGS, updatedAt: serverTimestamp() },
    { merge: true }
  );
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products/seed');
  }
  await writeAuditLog('Inicialización de catálogo', 'catalog', 'seed-2027', `Sincronizadas ${INITIAL_CATEGORIES.length} categorías, ${INITIAL_PRODUCTS.length} productos y ${INITIAL_PROMOTIONS.length} promociones.`);
  return {
    categories: INITIAL_CATEGORIES.length,
    products: INITIAL_PRODUCTS.length,
    promotions: INITIAL_PROMOTIONS.length,
  };
}

export async function saveProduct(product: Product): Promise<void> {
  const id = product.id || makeSafeId('prod');
  const availability = computeAvailability(product.stock);
  const { id: _ignored, ...rest } = product;
  const clean: Record<string, unknown> = {
    ...rest,
    sku: product.sku.trim().toUpperCase(),
    name: product.name.trim(),
    price: Number(product.price),
    stock: Math.max(0, Math.round(Number(product.stock))),
    availability,
    updatedAt: serverTimestamp(),
  };
  if (clean.previousPrice === undefined || clean.previousPrice === null || Number.isNaN(Number(clean.previousPrice))) {
    delete clean.previousPrice;
  } else {
    clean.previousPrice = Number(clean.previousPrice);
  }
  try {
    await setDoc(doc(db, 'products', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${id}`);
  }
  await writeAuditLog('Guardar producto', 'product', id, `${clean.sku} — ${clean.name} (${clean.price} €)`);
}

export async function deleteProduct(productId: string, label: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
  await writeAuditLog('Eliminar producto', 'product', productId, label);
}

export async function saveCategory(cat: Category): Promise<void> {
  const id = cat.id || cat.slug;
  const { id: _ignored, ...rest } = cat;
  try {
    await setDoc(doc(db, 'categories', id), rest);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
  }
  await writeAuditLog('Guardar categoría', 'category', id, cat.name);
}

export async function savePromotion(promo: Promotion): Promise<void> {
  const code = promo.code.trim().toUpperCase();
  const { id: _ignored, ...rest } = promo;
  try {
    await setDoc(doc(db, 'promotions', code), { ...rest, code });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `promotions/${code}`);
  }
  await writeAuditLog('Guardar promoción', 'promotion', code, `${promo.discountValue} (${promo.discountType})`);
}

export async function deletePromotion(code: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'promotions', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `promotions/${code}`);
  }
  await writeAuditLog('Eliminar promoción', 'promotion', code, code);
}

export async function saveBankSettings(settings: BankSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'bank'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/bank');
  }
  await writeAuditLog('Actualizar configuración bancaria', 'settings', 'bank', `Entidad: ${settings.bankName}`);
}

export async function saveGeneralSettings(settings: GeneralSettings): Promise<void> {
  try {
    await setDoc(doc(db, 'settings', 'general'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/general');
  }
  await writeAuditLog('Actualizar configuración general', 'settings', 'general', `Teléfono: ${settings.supportPhone}`);
}

export async function fetchAdminOrders(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchAdminReceipts(): Promise<ReceiptSubmissionRecord[]> {
  try {
    const q = query(collection(db, 'receiptSubmissions'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReceiptSubmissionRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'receiptSubmissions');
  }
}

export async function fetchAdminPromotions(): Promise<Promotion[]> {
  try {
    const snap = await getDocs(query(collection(db, 'promotions'), limit(50)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Promotion, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'promotions');
  }
}

export async function fetchAdminReviews(): Promise<ReviewRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'reviews'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'reviews');
  }
}

export async function fetchAdminNewsletter(): Promise<NewsletterRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'newsletter'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NewsletterRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'newsletter');
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUserRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function fetchAuditLogs(): Promise<AuditLogRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'auditLogs'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLogRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function fetchEmailNotifications(): Promise<EmailNotificationRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'emailNotifications'), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EmailNotificationRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'emailNotifications');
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
  const batch = writeBatch(db);
  const cleanOrder: Record<string, unknown> = {
    orderCode: order.orderCode,
    idempotencyKey: order.idempotencyKey,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingCountry: order.shippingCountry,
    shippingProvince: order.shippingProvince,
    shippingCity: order.shippingCity,
    shippingPostalCode: order.shippingPostalCode,
    shippingAddress: order.shippingAddress,
    items: order.items,
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    discount: order.discount,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus,
    shippingStatus,
    receiptUploaded: order.receiptUploaded,
    createdAt: order.createdAt,
    updatedAt: serverTimestamp(),
  };
  if (order.customerUid) cleanOrder.customerUid = order.customerUid;
  if (order.shippingNotes) cleanOrder.shippingNotes = order.shippingNotes;
  if (order.promoCode) cleanOrder.promoCode = order.promoCode;
  if (trackingNumber !== undefined && trackingNumber.trim()) cleanOrder.trackingNumber = trackingNumber.trim().slice(0, 80);
  if (internalNotes !== undefined && internalNotes.trim()) cleanOrder.internalNotes = internalNotes.trim().slice(0, 1000);

  batch.update(doc(db, 'orders', order.id), cleanOrder);

  const trackingPatch: Record<string, unknown> = {
    paymentStatus,
    shippingStatus,
    updatedAt: serverTimestamp(),
  };
  if (trackingNumber !== undefined && trackingNumber.trim()) {
    trackingPatch.trackingNumber = trackingNumber.trim().slice(0, 80);
  }
  batch.update(doc(db, 'orderTracking', order.orderCode), trackingPatch);

  if (receiptId && (paymentStatus === 'pago_confirmado' || paymentStatus === 'pago_rechazado' || paymentStatus === 'pago_en_revision')) {
    const rPatch: Record<string, unknown> = { reviewStatus: paymentStatus };
    if (adminComment?.trim()) rPatch.adminComment = adminComment.trim().slice(0, 500);
    batch.update(doc(db, 'receiptSubmissions', receiptId), rPatch);
  }

  if (deductStock) {
    for (const item of order.items) {
      batch.update(doc(db, 'products', item.productId), {
        stock: increment(-item.quantity),
        updatedAt: serverTimestamp(),
      });
    }
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
  }

  await writeAuditLog(
    'Actualizar estado de pedido',
    'order',
    order.orderCode,
    `Pago: ${paymentStatus}, Entrega: ${shippingStatus}${adminComment ? ` — ${adminComment}` : ''}`
  );

  // Trigger appropriate lifecycle email notification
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
    await updateDoc(doc(db, 'reviews', reviewId), { approved });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reviews/${reviewId}`);
  }
  await writeAuditLog('Moderar reseña', 'review', reviewId, approved ? 'Aprobada' : 'Ocultada');
}

export async function deleteReview(reviewId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'reviews', reviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `reviews/${reviewId}`);
  }
  await writeAuditLog('Eliminar reseña', 'review', reviewId, reviewId);
}

export async function saveAdminUser(adminId: string, payload: Omit<AdminUserRecord, 'id'>): Promise<void> {
  try {
    await setDoc(doc(db, 'admins', adminId), {
      ...payload,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${adminId}`);
  }
  await writeAuditLog('Guardar administrador', 'admin', adminId, `${payload.email} (${payload.role})`);
}
