// CASAVERA — transactional email dispatcher + notification log.
//
// Replaces the former Express endpoint POST /api/notifications/send.
//   * Guest events (pedido_creado, instrucciones_pago_enviadas,
//     justificante_recibido) may be sent without authentication;
//   * every other lifecycle event requires an authenticated admin;
//   * SMTP is configured through Supabase secrets (SMTP_HOST, SMTP_PORT,
//     SMTP_SECURE, SMTP_USER, SMTP_PASS, SMTP_FROM). When SMTP is not
//     configured the notification is logged as 'registrado' instead of
//     being sent (same graceful fallback as the old server.ts);
//   * every attempt is recorded in email_notifications (service role).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createTransport } from 'npm:nodemailer@7';
import {
  corsHeaders,
  jsonResponse,
  preflight,
  getClientIp,
  rateLimit,
  requireAdmin,
} from '../_shared/shared.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const VALID_EVENTS = new Set([
  'pedido_creado',
  'instrucciones_pago_enviadas',
  'justificante_recibido',
  'pago_confirmado',
  'pago_rechazado',
  'pedido_preparado',
  'pedido_enviado',
  'pedido_entregado',
  'pedido_cancelado',
]);

const GUEST_EVENTS = new Set([
  'pedido_creado',
  'instrucciones_pago_enviadas',
  'justificante_recibido',
]);

function getMailTransporter() {
  const host = (Deno.env.get('SMTP_HOST') ?? '').trim();
  const user = (Deno.env.get('SMTP_USER') ?? '').trim();
  const pass = (Deno.env.get('SMTP_PASS') ?? '').trim();
  if (!host || !user || !pass) return null;
  const port = Number(Deno.env.get('SMTP_PORT') ?? '587');
  const secure = (Deno.env.get('SMTP_SECURE') ?? '') === 'true';
  return createTransport({ host, port, secure, auth: { user, pass } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido.' }, 405);
  }

  const ip = getClientIp(req);
  if (!rateLimit(`mail:${ip}`, 30, 10 * 60 * 1000)) {
    return jsonResponse({ error: 'Límite de notificaciones alcanzado.' }, 429);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Datos de notificación no válidos.' }, 400);
  }

  const orderCode = typeof body.orderCode === 'string' ? body.orderCode : '';
  const event = typeof body.event === 'string' ? body.event : '';
  const recipientEmail = typeof body.recipientEmail === 'string' ? body.recipientEmail : '';
  const subject = typeof body.subject === 'string' ? body.subject : '';
  const emailBody = typeof body.body === 'string' ? body.body : '';

  if (
    !/^CV-[0-9A-Z-]{3,28}$/.test(orderCode.trim().toUpperCase()) ||
    !VALID_EVENTS.has(event) ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(recipientEmail) ||
    subject.trim().length < 2 ||
    subject.length > 200 ||
    emailBody.length > 4000
  ) {
    return jsonResponse({ error: 'Datos de notificación no válidos.' }, 400);
  }

  if (!GUEST_EVENTS.has(event)) {
    const admin = await requireAdmin(supabase, req);
    if (!admin.ok) return admin.response;
  }

  const transporter = getMailTransporter();
  let status: 'enviado' | 'registrado' | 'error' = 'registrado';
  let message = 'Notificación registrada (SMTP no configurado en este entorno).';

  if (transporter) {
    try {
      await transporter.sendMail({
        from: (Deno.env.get('SMTP_FROM') ?? '').trim() || 'CASAVERA <pedidos@casavera.es>',
        to: recipientEmail,
        subject: subject.trim(),
        text: emailBody,
      });
      status = 'enviado';
      message = 'Correo enviado correctamente.';
    } catch (err) {
      console.error('SMTP dispatch error:', err);
      status = 'error';
      message = 'No se pudo enviar el correo mediante SMTP.';
    }
  }

  await supabase.from('email_notifications').insert({
    id: `ntf-${crypto.randomUUID()}`,
    order_code: orderCode.trim().toUpperCase(),
    event,
    recipient_email: recipientEmail,
    subject: subject.trim().slice(0, 200),
    status,
  });

  return jsonResponse(
    {
      status,
      smtpConfigured: Boolean(transporter),
      message,
    },
    status === 'error' ? 502 : 200
  );
});
