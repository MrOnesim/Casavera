# CASAVERA — Supabase Security Specification

Backend: **Supabase** (Postgres + RLS + Auth + Storage + Edge Functions).
The former Firestore rules (`firestore.rules`) and Express server (`server.ts`)
are fully replaced by `supabase/migrations/0001_initial_schema.sql` and the
Edge Functions in `supabase/functions/`.

## Invariants

1. **No Auto-Confirmation of Payment**: neither guest checkout nor receipt
   submission can set `paymentStatus` to `pago_confirmado`. Only the
   `admin_update_order_status` RPC (guarded by `is_admin()`) can confirm or
   reject bank transfers. Guest receipt upload is limited to orders in
   `pendiente_de_pago` / `pago_rechazado`.
2. **Server-Side Pricing** (new, stronger than the Firestore version): the
   `place_order` RPC recomputes subtotal, discount, shipping and total from
   the `products`, `promotions` and `settings` tables. Client-sent prices are
   ignored entirely — price tampering is impossible.
3. **PII Isolation**: `orders` and `newsletter` have no public read policy.
   Order tracking uses `order_tracking` (zero PII) through the
   `get_order_tracking` RPC (exact validated code, no list/enumeration).
4. **Admin Identity**: single-password model — no admin account or email
   exists anywhere. `admin-login` verifies the unique password against the
   `ADMIN_PASSWORD_HASH` secret (SHA-256) and issues a short-lived HMAC
   session JWT; `admin-api` re-verifies it on every call and executes
   operations with the service role. (The former `admins`-table/Auth-user
   model and its bootstrap trigger were removed in migration 0003.)
5. **Configurable Banking**: bank details live in `settings` (key `bank`),
   writable by admins only.
6. **Immutable Audit Trail**: `audit_logs` has UPDATE/DELETE blocked by a
   trigger for **every** role (including `service_role`); insert is
   admin-only via RLS (the RPC writes its own entries with the definer role).
7. **File Upload Safety**: the `receipts` Storage bucket is private with no
   storage policies (service role only). The `receipt-upload` Edge Function
   validates MIME allowlist + magic bytes + configurable size cap (≤10 MB,
   default 5 MB), stores a random UUID key, and rolls back the upload if the
   database insert fails. Admin previews stream through `receipt-view`, which
   verifies the caller JWT + admins allowlist. Product photos live in the
   separate PUBLIC `product-images` bucket (migration 0002): world-readable
   for the storefront, writable only by admins (`is_admin()` storage
   policies), capped at 5 MB JPG/PNG/WEBP.
8. **Strict Types & Bounds**: every column carries CHECK constraints (lengths,
   regexes, numeric ranges, status enums) mirroring the old rules — enforced
   by the database itself, for every role and every path.
9. **Idempotent Checkout**: `orders.idempotency_key` is UNIQUE; replaying the
   same key returns the existing order instead of duplicating it.
10. **Atomic Lifecycle Transitions**: the `admin-api` `orders.updateStatus` operation updates
    order + tracking + receipt review + optional stock deduction + audit log
    server-side in one guarded sequence (status enums validated; immutable fields still enforced by database triggers).

## Dirty Dozen Test Payloads (expected: rejected)

Run these against the deployed project (SQL editor or psql as anon/authenticated):

1. Guest calls `place_order` with a forged `total: 0.01` → ignored; server
   recomputes from catalog (test passes trivially — client totals are unused).
2. Guest calls `place_order` with `promoCode: 'FAKE'` → `INVALID_PROMO_CODE`.
3. Guest calls `place_order` with an unpublished product id → `INVALID_ITEM_PRODUCT`.
4. Guest SELECTs `orders` / `order_tracking` / `receipt_submissions` → RLS
   returns zero rows (no policy).
5. Guest calls `admin_update_order_status` → `FORBIDDEN` (is_admin false).
6. Guest calls `get_order_tracking('CV-2027-ABCD')` for a nonexistent code → null.
7. Guest UPDATEs `order_tracking` directly → RLS denies (no update policy).
8. Non-admin UPDATEs `settings` (IBAN swap) → RLS denies.
9. Non-admin UPDATEs `products` price to 0.01 → RLS denies.
10. Anyone UPDATEs/DELETEs `audit_logs` → `AUDIT_LOGS_IMMUTABLE` trigger
    (even service_role).
11. Guest INSERTs a review with `approved: true` → RLS `with check` denies.
12. Guest INSERTs a newsletter row with `consent: false` → RLS denies;
    duplicate email → unique violation handled gracefully.
13. Upload of a `.exe` renamed to `.pdf` → magic-byte check in `receipt-upload`.
14. Upload against an order already `pago_confirmado` → HTTP 409.
15. Non-admin calls `receipt-view` → 401/403.

## Notes / Accepted deviations

- `admins.id` is text (no FK to `auth.users`) so an admin can be
  pre-registered before the user ever signs in; `is_admin()` compares it
  against `auth.uid()`. A typo'd id simply never matches.
- Edge Function rate limits are in-memory per isolate (best effort), like the
  old Express implementation. Add platform-level limits for production scale.
- Review moderation is restricted to the `approved` column by a trigger guard
  (mirrors the old `diff().hasOnly(['approved'])` rule).
