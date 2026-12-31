// CASAVERA — single-password admin login.
//
// Verifies ONE password against the SHA-256 hash stored in the
// ADMIN_PASSWORD_HASH secret (Supabase secrets — never in the repo, never in
// the frontend bundle beyond the public hash). On success it issues a
// short-lived HMAC admin-session JWT used by admin-api / receipt-view /
// notify. There is no admin user account and no email anywhere.
import { createClient } from 'npm:@supabase/supabase-js@2';
import {
  jsonResponse,
  preflight,
  getClientIp,
  rateLimit,
  sha256Hex,
  signAdminToken,
} from '../_shared/shared.ts';

// Service client is only needed so shared helpers keep a uniform shape;
// login itself does not touch the database.
createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Método no permitido.' }, 405);
  }

  const ip = getClientIp(req);
  if (!rateLimit(`login:${ip}`, 10, 10 * 60 * 1000)) {
    return jsonResponse(
      { error: 'Demasiados intentos. Inténtalo de nuevo en unos minutos.' },
      429
    );
  }

  const expectedHash = (Deno.env.get('ADMIN_PASSWORD_HASH') ?? '').trim().toLowerCase();
  if (!expectedHash) {
    console.error('ADMIN_PASSWORD_HASH secret is not configured');
    return jsonResponse({ error: 'Acceso no configurado.' }, 500);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Contraseña incorrecta.' }, 401);
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (!password) {
    return jsonResponse({ error: 'Contraseña incorrecta.' }, 401);
  }

  const actualHash = await sha256Hex(password);
  // Constant-length compare (both are 64-char hex strings).
  let diff = 0;
  for (let i = 0; i < expectedHash.length; i++) {
    diff |= expectedHash.charCodeAt(i) ^ (actualHash[i]?.charCodeAt(0) ?? 0);
  }
  if (actualHash.length !== expectedHash.length || diff !== 0) {
    return jsonResponse({ error: 'Contraseña incorrecta.' }, 401);
  }

  const { token, expiresAt } = await signAdminToken();
  return jsonResponse({ token, expiresAt });
});
