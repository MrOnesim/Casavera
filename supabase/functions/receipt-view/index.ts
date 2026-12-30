// CASAVERA — admin-only retrieval of private payment receipts.
//
// Replaces the former Express endpoint GET /api/admin/receipts/:storageKey.
// The 'receipts' bucket has NO storage policies (service role only); this
// function verifies the caller's JWT + admins allowlist, then streams the
// file with safe headers.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, jsonResponse, preflight, requireAdmin } from '../_shared/shared.ts';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  { auth: { persistSession: false, autoRefreshToken: false } }
);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return preflight();
  if (req.method !== 'GET') {
    return jsonResponse({ error: 'Método no permitido.' }, 405);
  }

  const url = new URL(req.url);
  const storageKey = url.searchParams.get('storageKey') ?? '';
  const download = url.searchParams.get('download') === '1';

  if (!/^[a-f0-9-]{20,80}\.(jpg|png|pdf)$/.test(storageKey)) {
    return jsonResponse({ error: 'Clave de archivo no válida.' }, 400);
  }

  const admin = await requireAdmin(supabase, req);
  if (!admin.ok) return admin.response;

  const { data: blob, error } = await supabase.storage.from('receipts').download(storageKey);
  if (error || !blob) {
    return jsonResponse({ error: 'Justificante no encontrado.' }, 404);
  }

  const ext = storageKey.slice(storageKey.lastIndexOf('.')).toLowerCase();
  const contentType =
    ext === '.pdf' ? 'application/pdf' : ext === '.png' ? 'image/png' : 'image/jpeg';

  const headers = new Headers(corsHeaders);
  headers.set('Content-Type', contentType);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Cache-Control', 'private, no-store');
  headers.set(
    'Content-Disposition',
    `${download ? 'attachment' : 'inline'}; filename="${storageKey}"`
  );

  return new Response(blob, { status: 200, headers });
});
