// CASAVERA — admin operations proxy (single-password model).
//
// Every call must carry a valid admin-session JWT issued by admin-login
// (verified in requireAdmin). Operations then run with the service role, so
// NO Supabase Auth user / email exists anywhere in this system. The exposed
// surface is a fixed allowlist of operations — no arbitrary SQL, no table
// passthrough.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { jsonResponse, preflight, requireAdmin } from '../_shared/shared.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

type Row = Record<string, unknown>;

class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function dbError(error: { message: string } | null, label: string): void {
  if (error) throw new HttpError(500, `${label}: ${error.message}`);
}

async function listRows(table: string, orderCol: string, limit: number): Promise<Row[]> {
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .order(orderCol, { ascending: false })
    .limit(limit);
  dbError(error, table);
  return (data ?? []) as Row[];
}

const PAYMENT_STATUSES = new Set([
  'pendiente_de_pago',
  'justificante_recibido',
  'pago_en_revision',
  'pago_confirmado',
  'pago_rechazado',
  'reembolso_pendiente',
  'reembolsado',
]);
const SHIPPING_STATUSES = new Set([
  'pendiente',
  'preparando',
  'enviado',
  'entregado',
  'cancelado',
]);

async function updateOrderStatus(args: Row): Promise<Row> {
  const orderId = String(args.orderId ?? '');
  const paymentStatus = String(args.paymentStatus ?? '');
  const shippingStatus = String(args.shippingStatus ?? '');
  const trackingNumber =
    typeof args.trackingNumber === 'string' ? args.trackingNumber.trim().slice(0, 80) : '';
  const internalNotes =
    typeof args.internalNotes === 'string' ? args.internalNotes.trim().slice(0, 1000) : '';
  const receiptId = typeof args.receiptId === 'string' && args.receiptId ? args.receiptId : null;
  const adminComment =
    typeof args.adminComment === 'string' ? args.adminComment.trim().slice(0, 500) : '';

  if (!PAYMENT_STATUSES.has(paymentStatus)) throw new HttpError(400, 'INVALID_PAYMENT_STATUS');
  if (!SHIPPING_STATUSES.has(shippingStatus)) throw new HttpError(400, 'INVALID_SHIPPING_STATUS');

  const { data: order, error: fetchError } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .maybeSingle();
  dbError(fetchError, 'orders fetch');
  if (!order) throw new HttpError(404, 'ORDER_NOT_FOUND');

  const orderPatch: Row = {
    payment_status: paymentStatus,
    shipping_status: shippingStatus,
  };
  if (trackingNumber) orderPatch.tracking_number = trackingNumber;
  if (internalNotes) orderPatch.internal_notes = internalNotes;

  const { error: orderError } = await supabase
    .from('orders')
    .update(orderPatch)
    .eq('id', orderId);
  dbError(orderError, 'orders update');

  const trackPatch: Row = {
    payment_status: paymentStatus,
    shipping_status: shippingStatus,
  };
  if (trackingNumber) trackPatch.tracking_number = trackingNumber;
  const { error: trackError } = await supabase
    .from('order_tracking')
    .update(trackPatch)
    .eq('order_code', order.order_code);
  dbError(trackError, 'order_tracking update');

  if (
    receiptId &&
    ['pago_en_revision', 'pago_confirmado', 'pago_rechazado'].includes(paymentStatus)
  ) {
    const receiptPatch: Row = { review_status: paymentStatus };
    if (adminComment) receiptPatch.admin_comment = adminComment;
    const { error: receiptError } = await supabase
      .from('receipt_submissions')
      .update(receiptPatch)
      .eq('id', receiptId);
    dbError(receiptError, 'receipt update');
  }

  if (args.deductStock === true) {
    const qtyByProduct = new Map<string, number>();
    for (const item of (order.items as Array<Record<string, unknown>>) ?? []) {
      const pid = String(item.productId ?? '');
      const qty = Number(item.quantity) || 0;
      if (pid && qty > 0) qtyByProduct.set(pid, (qtyByProduct.get(pid) ?? 0) + qty);
    }
    for (const [pid, qty] of qtyByProduct) {
      const { data: prod, error: prodError } = await supabase
        .from('products')
        .select('stock')
        .eq('id', pid)
        .maybeSingle();
      dbError(prodError, 'products fetch');
      if (prod) {
        const { error: stockError } = await supabase
          .from('products')
          .update({ stock: Math.max(0, Number(prod.stock) - qty) })
          .eq('id', pid);
        dbError(stockError, 'products stock update');
      }
    }
  }

  const details = (
    `Pago: ${paymentStatus}, Entrega: ${shippingStatus}` +
    (adminComment ? ` — ${adminComment}` : '')
  ).slice(0, 600);
  const { error: auditError } = await supabase.from('audit_logs').insert({
    id: `aud-${crypto.randomUUID()}`,
    actor_email: 'admin@casavera.es',
    action: 'Actualizar estado de pedido',
    entity_type: 'order',
    entity_id: String(order.order_code),
    details,
  });
  dbError(auditError, 'audit insert');

  return { ok: true };
}

async function dispatch(op: string, args: Row): Promise<unknown> {
  switch (op) {
    case 'session.ping':
      return { ok: true };

    case 'orders.list':
      return listRows('orders', 'created_at', 150);
    case 'receipts.list':
      return listRows('receipt_submissions', 'created_at', 150);
    case 'promotions.list': {
      const { data, error } = await supabase.from('promotions').select('*').limit(50);
      dbError(error, 'promotions');
      return data ?? [];
    }
    case 'reviews.list':
      return listRows('reviews', 'created_at', 100);
    case 'newsletter.list':
      return listRows('newsletter', 'created_at', 100);
    case 'admins.list': {
      const { data, error } = await supabase.from('admins').select('*').limit(50);
      dbError(error, 'admins');
      return data ?? [];
    }
    case 'audit.list':
      return listRows('audit_logs', 'created_at', 100);
    case 'notifications.list':
      return listRows('email_notifications', 'created_at', 100);

    case 'products.upsert': {
      const { error } = await supabase
        .from('products')
        .upsert(args.row as Row, { onConflict: 'id' });
      dbError(error, 'products upsert');
      return { ok: true };
    }
    case 'products.delete': {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', String(args.id ?? ''));
      dbError(error, 'products delete');
      return { ok: true };
    }
    case 'categories.upsert': {
      const { error } = await supabase
        .from('categories')
        .upsert(args.row as Row, { onConflict: 'id' });
      dbError(error, 'categories upsert');
      return { ok: true };
    }
    case 'categories.delete': {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', String(args.id ?? ''));
      dbError(error, 'categories delete');
      return { ok: true };
    }
    case 'promotions.upsert': {
      const { error } = await supabase
        .from('promotions')
        .upsert(args.row as Row, { onConflict: 'id' });
      dbError(error, 'promotions upsert');
      return { ok: true };
    }
    case 'promotions.delete': {
      const { error } = await supabase
        .from('promotions')
        .delete()
        .eq('code', String(args.code ?? ''));
      dbError(error, 'promotions delete');
      return { ok: true };
    }
    case 'settings.upsert': {
      const key = String(args.key ?? '');
      if (key !== 'bank' && key !== 'general') throw new HttpError(400, 'INVALID_SETTINGS_KEY');
      const { error } = await supabase
        .from('settings')
        .upsert({ key, data: args.data as Row }, { onConflict: 'key' });
      dbError(error, 'settings upsert');
      return { ok: true };
    }
    case 'reviews.moderate': {
      const { error } = await supabase
        .from('reviews')
        .update({ approved: args.approved === true })
        .eq('id', String(args.id ?? ''));
      dbError(error, 'reviews moderate');
      return { ok: true };
    }
    case 'reviews.delete': {
      const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', String(args.id ?? ''));
      dbError(error, 'reviews delete');
      return { ok: true };
    }
    case 'admins.upsert': {
      const { error } = await supabase.from('admins').upsert(args.row as Row, {
        onConflict: 'id',
      });
      dbError(error, 'admins upsert');
      return { ok: true };
    }
    case 'orders.updateStatus':
      return updateOrderStatus(args);

    case 'catalog.seed': {
      const categories = (args.categories as Row[]) ?? [];
      const products = (args.products as Row[]) ?? [];
      const promotions = (args.promotions as Row[]) ?? [];
      const settings = (args.settings as Row) ?? {};
      const steps: Array<[string, Row[], string]> = [
        ['categories', categories, 'id'],
        ['products', products, 'id'],
        ['promotions', promotions, 'id'],
      ];
      for (const [table, rows, conflict] of steps) {
        if (rows.length === 0) continue;
        const { error } = await supabase.from(table).upsert(rows, { onConflict: conflict });
        dbError(error, `${table} seed`);
      }
      const { error: settingsError } = await supabase
        .from('settings')
        .upsert({ key: 'general', data: settings }, { onConflict: 'key' });
      dbError(settingsError, 'settings seed');
      return { ok: true };
    }

    case 'audit.write': {
      const { error } = await supabase.from('audit_logs').insert({
        id: `aud-${crypto.randomUUID()}`,
        actor_email: 'admin@casavera.es',
        action: String(args.action ?? '').slice(0, 120),
        entity_type: String(args.entityType ?? '').slice(0, 60),
        entity_id: String(args.entityId ?? '').slice(0, 128),
        details: String(args.details ?? '').slice(0, 600),
      });
      dbError(error, 'audit write');
      return { ok: true };
    }

    case 'product-images.signed-url': {
      const path = String(args.path ?? '');
      if (!/^[a-zA-Z0-9_\-]+\.(jpg|png|webp)$/.test(path)) {
        throw new HttpError(400, 'INVALID_IMAGE_PATH');
      }
      const { data, error } = await supabase.storage
        .from('product-images')
        .createSignedUploadUrl(path);
      dbError(error, 'signed upload url');
      if (!data) throw new HttpError(500, 'signed upload url: no data');
      return {
        path,
        signedUrl: data.signedUrl,
        token: data.token,
        publicUrl: `${Deno.env.get('SUPABASE_URL') ?? ''}/storage/v1/object/public/product-images/${path}`,
      };
    }
    case 'product-images.remove': {
      const paths = Array.isArray(args.paths)
        ? (args.paths as unknown[]).filter((p): p is string => typeof p === 'string')
        : [];
      const { error } = await supabase.storage.from('product-images').remove(paths);
      dbError(error, 'product-images remove');
      return { ok: true };
    }

    default:
      throw new HttpError(400, `UNKNOWN_OP:${op}`);
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido.' }, 405);
  }

  const admin = await requireAdmin(supabase, req);
  if (!admin.ok) return admin.response;

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Solicitud no válida.' }, 400);
  }

  const op = typeof body.op === 'string' ? body.op : '';
  try {
    const data = await dispatch(op, body);
    return jsonResponse({ data });
  } catch (err) {
    if (err instanceof HttpError) {
      return jsonResponse({ error: err.message }, err.status);
    }
    console.error('admin-api error:', err);
    return jsonResponse({ error: 'Error interno del panel.' }, 500);
  }
});
