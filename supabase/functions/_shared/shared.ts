// Shared helpers for CASAVERA Edge Functions.
import type { SupabaseClient } from 'npm:@supabase/supabase-js@2';

export const corsHeaders: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
};

export function preflight(): Response {
  return new Response(null, { status: 204, headers: corsHeaders });
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export function getClientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0]?.trim() || 'unknown';
  return req.headers.get('x-real-ip') || 'unknown';
}

// Best-effort in-memory rate limiter (per isolate). Good enough to blunt
// casual abuse; pair with platform-level limits for production scale.
const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;
  bucket.count += 1;
  return true;
}

export function matchesMagicBytes(buffer: Uint8Array, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }
  if (mimeType === 'application/pdf') {
    return buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46;
  }
  return false;
}

// ── Single-password admin sessions ──────────────────────────────────────────
// There is NO admin user account / email anywhere. Access is granted by one
// password verified server-side (admin-login function) which issues a short
// HMAC-signed JWT (HS256, keyed with the service-role secret that only exists
// inside Edge Functions). All admin operations go through admin-api, which
// re-verifies this token on every call and then uses the service role.

function base64UrlEncode(data: Uint8Array): string {
  let s = '';
  for (const b of data) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function hmacKey(): Promise<CryptoKey> {
  const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;

export async function signAdminToken(): Promise<{ token: string; expiresAt: number }> {
  const header = base64UrlEncode(
    new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  );
  const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_TTL_MS / 1000;
  const payload = base64UrlEncode(
    new TextEncoder().encode(
      JSON.stringify({ sub: 'casavera-admin', role: 'admin', exp })
    )
  );
  const unsigned = `${header}.${payload}`;
  const sig = await crypto.subtle.sign(
    'HMAC',
    await hmacKey(),
    new TextEncoder().encode(unsigned)
  );
  return { token: `${unsigned}.${base64UrlEncode(new Uint8Array(sig))}`, expiresAt: exp * 1000 };
}

export async function verifyAdminSession(req: Request): Promise<boolean> {
  const header = req.headers.get('authorization') || '';
  if (!header.toLowerCase().startsWith('bearer ')) return false;
  const token = header.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  try {
    const [h, p, s] = parts;
    const expected = await crypto.subtle.sign(
      'HMAC',
      await hmacKey(),
      new TextEncoder().encode(`${h}.${p}`)
    );
    if (base64UrlEncode(new Uint8Array(expected)) !== s) return false;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(p))) as {
      sub?: string;
      exp?: number;
    };
    return (
      payload.sub === 'casavera-admin' &&
      typeof payload.exp === 'number' &&
      payload.exp * 1000 > Date.now()
    );
  } catch {
    return false;
  }
}

// Verifies the caller's admin-session JWT (single-password model).
// The supabase parameter is kept for signature compatibility with older
// call sites; authorization no longer depends on Supabase Auth users.
export async function requireAdmin(
  _supabase: SupabaseClient,
  req: Request
): Promise<{ ok: true; userId: string } | { ok: false; response: Response }> {
  if (await verifyAdminSession(req)) {
    return { ok: true, userId: 'casavera-admin' };
  }
  return {
    ok: false,
    response: jsonResponse({ error: 'Sesión de administrador no válida.' }, 401),
  };
}
