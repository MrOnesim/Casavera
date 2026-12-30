// CASAVERA — private payment-receipt upload (guest-facing).
//
// Replaces the former Express endpoint POST /api/receipts/upload.
// Validation mirrors the old server.ts + Firestore rules:
//   * order code format + the order must exist and be awaiting payment
//     ('pendiente_de_pago') or rejected ('pago_rechazado');
//   * MIME allowlist (JPG/PNG/PDF) + magic-byte verification;
//   * configurable size cap (1–10 MB, default 5 MB, hard ceiling 10 MB);
//   * random UUID storage key inside the PRIVATE 'receipts' bucket;
//   * inserts the receipt_submissions row with review_status
//     'justificante_recibido' (NEVER an auto-confirmation) and flips the
//     tracking/order receipt flags atomically enough for this flow.
//
// Deno Deploy / Supabase Edge Runtime.
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  corsHeaders,
  jsonResponse,
  preflight,
  getClientIp,
  rateLimit,
  matchesMagicBytes,
} from '../_shared/shared.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'application/pdf': '.pdf',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido.' }, 405);
  }

  const ip = getClientIp(req);
  if (!rateLimit(`upload:${ip}`, 20, 10 * 60 * 1000)) {
    return jsonResponse(
      { error: 'Demasiados intentos. Inténtalo de nuevo en unos minutos.' },
      429
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonResponse({ error: 'Solicitud no válida.' }, 400);
  }

  const file = form.get('receipt');
  const orderCode = String(form.get('orderCode') ?? '').trim().toUpperCase();
  const maxSizeMbRaw = Number(form.get('maxSizeMb') ?? 5);
  const maxSizeMb =
    Number.isFinite(maxSizeMbRaw) && maxSizeMbRaw >= 1 && maxSizeMbRaw <= 10
      ? maxSizeMbRaw
      : 5;
  const transferDate = String(form.get('transferDate') ?? '').trim();
  const transferAmount = Number(String(form.get('transferAmount') ?? '').replace(',', '.'));
  const transferReference = String(form.get('transferReference') ?? '').trim();
  const senderName = String(form.get('senderName') ?? '').trim();

  if (!/^CV-[0-9A-Z-]{3,28}$/.test(orderCode)) {
    return jsonResponse({ error: 'Código de pedido no válido.' }, 400);
  }
  if (!(file instanceof File)) {
    return jsonResponse({ error: 'Debes adjuntar un archivo de justificante.' }, 400);
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return jsonResponse(
      { error: 'Formato no admitido. Solo se aceptan JPG, JPEG, PNG o PDF.' },
      400
    );
  }
  if (file.size <= 0 || file.size > maxSizeMb * 1024 * 1024) {
    return jsonResponse(
      { error: `El archivo supera el tamaño máximo permitido de ${maxSizeMb} MB.` },
      400
    );
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(transferDate)) {
    return jsonResponse({ error: 'Introduce una fecha de transferencia válida.' }, 400);
  }
  if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
    return jsonResponse({ error: 'El importe transferido debe ser mayor que 0 €.' }, 400);
  }
  if (transferReference.length < 2 || transferReference.length > 120) {
    return jsonResponse(
      { error: 'Indica la referencia o concepto de la transferencia (2–120 caracteres).' },
      400
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  if (!matchesMagicBytes(buffer, file.type)) {
    return jsonResponse(
      { error: 'El contenido del archivo no coincide con su formato declarado.' },
      400
    );
  }

  // The order must exist and still accept receipts.
  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, order_code, payment_status')
    .eq('order_code', orderCode)
    .maybeSingle();
  if (orderError) {
    return jsonResponse({ error: 'No se pudo verificar el pedido.' }, 500);
  }
  if (!order) {
    return jsonResponse({ error: 'Pedido no encontrado.' }, 404);
  }
  if (!['pendiente_de_pago', 'pago_rechazado'].includes(order.payment_status)) {
    return jsonResponse(
      { error: 'Este pedido ya no admite justificantes de pago.' },
      409
    );
  }

  const ext = MIME_TO_EXT[file.type];
  const storageKey = `${crypto.randomUUID()}${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('receipts')
    .upload(storageKey, buffer, { contentType: file.type, upsert: false });
  if (uploadError) {
    console.error('Receipt upload error:', uploadError);
    return jsonResponse({ error: 'Error al guardar el justificante.' }, 500);
  }

  const safeName =
    (file.name || 'justificante').replace(/[^a-zA-Z0-9._\- ]/g, '_').slice(0, 180) ||
    'justificante';

  const { error: insertError } = await supabase.from('receipt_submissions').insert({
    id: `rcp-${crypto.randomUUID()}`,
    order_id: order.id,
    order_code: orderCode,
    storage_key: storageKey,
    original_file_name: safeName,
    mime_type: file.type,
    file_size: file.size,
    transfer_date: transferDate,
    transfer_amount: transferAmount,
    sender_name: senderName ? senderName.slice(0, 120) : null,
    transfer_reference: transferReference.slice(0, 120),
    review_status: 'justificante_recibido',
  });
  if (insertError) {
    console.error('Receipt insert error:', insertError);
    await supabase.storage.from('receipts').remove([storageKey]);
    return jsonResponse({ error: 'No se pudo registrar el justificante.' }, 500);
  }

  await supabase
    .from('order_tracking')
    .update({ payment_status: 'justificante_recibido', receipt_uploaded: true })
    .eq('order_code', orderCode);
  await supabase
    .from('orders')
    .update({ receipt_uploaded: true })
    .eq('id', order.id);

  return jsonResponse(
    {
      storageKey,
      originalFileName: safeName,
      mimeType: file.type,
      fileSize: file.size,
    },
    201
  );
});
