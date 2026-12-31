export type PaymentStatus =
  | 'pendiente_de_pago'
  | 'justificante_recibido'
  | 'pago_en_revision'
  | 'pago_confirmado'
  | 'pago_rechazado'
  | 'reembolso_pendiente'
  | 'reembolsado';

export type ShippingStatus =
  | 'pendiente'
  | 'preparando'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export type ProductAvailability = 'en_stock' | 'pocas_unidades' | 'agotado';

export type NotificationEvent =
  | 'pedido_creado'
  | 'instrucciones_pago_enviadas'
  | 'justificante_recibido'
  | 'pago_confirmado'
  | 'pago_rechazado'
  | 'pedido_preparado'
  | 'pedido_enviado'
  | 'pedido_entregado'
  | 'pedido_cancelado';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
  active: boolean;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand?: string;
  model?: string;
  categoryId: string;
  shortDescription?: string;
  longDescription?: string;
  price: number;
  previousPrice?: number | null;
  stock: number;
  weightKg?: number;
  dimensions?: string;
  availability: ProductAvailability;
  published: boolean;
  featured?: boolean;
  isNew?: boolean;
  isOffer?: boolean;
  imageUrl: string;
  gallery?: string[];
  specs?: ProductSpec[];
  // Detailed technical specifications
  energyClass?: string;
  warrantyYears?: number;
  materials?: string;
  relatedIds?: string[];
  rating?: number;
  reviewCount?: number;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
  maxStock: number;
}

export interface Promotion {
  id: string;
  code: string;
  description?: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
  active: boolean;
  expiresAt?: string;
}

export interface BankSettings {
  accountHolder: string;
  iban: string;
  bankName: string;
  conceptPrefix?: string;
  instructions: string;
  updatedAt?: unknown;
}

export interface GeneralSettings {
  storeName: string;
  supportPhone: string;
  supportEmail: string;
  maxReceiptSizeMb: number;
  shippingFee: number;
  freeShippingThreshold: number;
  vatRate: number;
  campaignPeriod?: string;
  companyAddress?: string;
  companyCIF?: string;
  updatedAt?: unknown;
}

export interface OrderItemRecord {
  productId: string;
  sku: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  idempotencyKey: string;
  customerUid?: string;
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
  items: OrderItemRecord[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentMethod: 'transferencia_bancaria';
  paymentStatus: PaymentStatus;
  shippingStatus: ShippingStatus;
  trackingNumber?: string;
  internalNotes?: string;
  receiptUploaded: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTrackingRecord {
  orderCode: string;
  orderId: string;
  itemsSummary: Array<{ name: string; quantity: number; price: number }>;
  total: number;
  paymentStatus: PaymentStatus;
  shippingStatus: ShippingStatus;
  trackingNumber?: string;
  receiptUploaded: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReceiptSubmissionRecord {
  id: string;
  orderId: string;
  orderCode: string;
  storageKey: string;
  originalFileName: string;
  mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
  fileSize: number;
  transferDate: string;
  transferAmount: number;
  senderName?: string;
  transferReference: string;
  reviewStatus: 'justificante_recibido' | 'pago_en_revision' | 'pago_confirmado' | 'pago_rechazado';
  adminComment?: string;
  createdAt?: unknown;
}

export interface ReviewRecord {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt?: unknown;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  role: 'superadmin' | 'admin' | 'operaciones';
  active: boolean;
  createdAt?: unknown;
}

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  createdAt?: unknown;
}

export interface EmailNotificationRecord {
  id: string;
  orderCode: string;
  event: NotificationEvent;
  recipientEmail: string;
  subject: string;
  status: 'enviado' | 'registrado' | 'error';
  createdAt?: unknown;
}

export interface NewsletterRecord {
  id: string;
  email: string;
  consent: boolean;
  createdAt?: unknown;
}

export type AppView =
  | 'home'
  | 'catalog'
  | 'offers'
  | 'product'
  | 'checkout'
  | 'tracking'
  | 'contact'
  | 'legal'
  | 'auth'
  | 'account'
  | 'admin'
  | 'not-found'
  | 'about';

export type LegalPageKey =
  | 'aviso-legal'
  | 'privacidad'
  | 'cookies'
  | 'condiciones'
  | 'devoluciones'
  | 'garantias'
  | 'envios';
