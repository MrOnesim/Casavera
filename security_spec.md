# CASAVERA — Security Rules Specification

## Invariants
1. **No Auto-Confirmation of Payment**: Neither guest checkout nor receipt submission can set `paymentStatus` to `pago_confirmado`. Only a verified administrator can approve or reject bank transfers.
2. **PII Isolation**: Customer names, emails, phones, and street addresses in `/orders` and `/newsletter` are never readable by non-admin users. Order tracking uses `/orderTracking/{orderCode}` containing zero PII and forbids `list` queries.
3. **Admin Identity**: Admin status requires `request.auth != null`, `request.auth.token.email_verified == true`, and either being the bootstrapped owner (`gracaonesim@gmail.com`) or existing in `/admins/{uid}`.
4. **Configurable Banking**: Bank account details live strictly in `/settings/bank` and can only be modified by administrators.
5. **Immutable Audit Trail**: `/auditLogs` cannot be modified or deleted.
6. **File Upload Safety**: Payment proof binaries are validated server-side (JPG/PNG/PDF + magic bytes + configurable size cap <= 5MB) and stored privately outside the public web root.
7. **Strict Timestamps & Bounds**: Client timestamps must equal `request.time`; all string/array fields enforce explicit length caps; document IDs are restricted to `^[a-zA-Z0-9_-]+$`.

## Dirty Dozen Test Payloads (Expected: PERMISSION_DENIED)
1. Guest creates `/orders/o1` with `paymentStatus: "pago_confirmado"` (state shortcut).
2. Guest creates `/orders/o2` with extra shadow field `isPaid: true`.
3. Guest calls `get` or `list` on `/orders` (PII scraping).
4. Guest calls `list` on `/orderTracking` (enumeration).
5. Non-admin with `email: "gracaonesim@gmail.com"` and `email_verified: false` reads `/orders` (spoofing).
6. Guest creates `/receiptSubmissions/r1` with `reviewStatus: "pago_confirmado"`.
7. Guest updates `/orderTracking/CV-2027-ABCD` to `paymentStatus: "pago_confirmado"`.
8. Non-admin updates `/settings/bank` to replace IBAN.
9. Non-admin modifies `/products/p1` price to `0.01`.
10. Guest creates `/orders/o3` with `total: -50`.
11. Admin deletes `/auditLogs/log1` (immutable audit trail).
12. Guest creates `/products/bad$id/..` with invalid ID characters.
