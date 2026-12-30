-- ============================================================================
-- CASAVERA migration smoke test (run AFTER local_postgres_stub.sql and
-- 0001_initial_schema.sql, as superuser postgres).
-- Every assertion prints a NOTICE; expected failures are caught and printed
-- as EXPECTED_*. Grep the output for UNEXPECTED to spot regressions.
-- ============================================================================

\echo '== SEED =='
insert into categories (id, name, slug, sort_order, active) values
  ('cocina', 'Cocina y pequenos electrodomesticos', 'cocina', 1, true);
insert into products (id, sku, name, category_id, price, stock, availability, published, image_url) values
  ('prod-01', 'CV-COC-001', 'Freidora de aire digital', 'cocina', 100.00, 5, 'en_stock', true, '/img/fritura.jpg'),
  ('prod-02', 'CV-COC-002', 'Producto no publicado', 'cocina', 50.00, 5, 'en_stock', false, '/img/x.jpg');
insert into promotions (id, code, discount_type, discount_value, min_subtotal, active, expires_at) values
  ('CASAVERA10', 'CASAVERA10', 'percent', 10, 150, true, '2027-12-31');
insert into settings (key, data) values
  ('general', '{"storeName":"CASAVERA","shippingFee":6.9,"freeShippingThreshold":120,"vatRate":21}'::jsonb);

\echo '== 1. OWNER BOOTSTRAP TRIGGER =='
insert into auth.users (id, email, raw_user_meta_data) values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'gracaonesim@gmail.com', '{"full_name":"Owner Test"}');
do $$
declare n integer; r text;
begin
  select count(*), max(role) into n, r from admins where id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
  raise notice 'OWNER_BOOTSTRAP rows=% role=%', n, r; -- expect rows=1 role=superadmin
end $$;

\echo '== 2. ANON CHECKOUT — PRICE TAMPERING IGNORED, SERVER PRICING =='
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$
declare row record;
begin
  -- Client sends total: 0.01 (tampered). Server must compute 2 x 100 = 200.00
  -- (>= 120 free-shipping threshold) and IGNORE the forged client total.
  select * into row from public.place_order('{
    "orderCode":"CV-2027-TEST01","idempotencyKey":"idem-test-00000001",
    "customerName":"Ana Lopez","customerEmail":"ana@correo.es","customerPhone":"+34600111222",
    "shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid",
    "shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123",
    "items":[{"productId":"prod-01","quantity":2}],"total":0.01}'::jsonb);
  raise notice 'TEST01 code=% total=% (expect CV-2027-TEST01 / 200.00)', row.order_code, row.total;
end $$;
do $$
declare row record;
begin
  -- 2 x 100 = 200 >= 120 free-shipping threshold -> total 200.00
  select * into row from public.place_order('{
    "orderCode":"CV-2027-TEST02","idempotencyKey":"idem-test-00000002",
    "customerName":"Luis Garcia","customerEmail":"luis@correo.es","customerPhone":"+34600333444",
    "shippingCountry":"Espana","shippingProvince":"Barcelona","shippingCity":"Barcelona",
    "shippingPostalCode":"08001","shippingAddress":"Rambla 1",
    "items":[{"productId":"prod-01","quantity":2}]}'::jsonb);
  raise notice 'TEST02 total=% (expect 200.00 — free shipping)', row.total;
end $$;

\echo '== 3. ANON CANNOT READ PII TABLES (RLS) =='
do $$
declare n bigint;
begin
  select count(*) into n from orders;
  raise notice 'ANON_ORDERS_VISIBLE=% (expect 0)', n;
  select count(*) into n from order_tracking;
  raise notice 'ANON_TRACKING_VISIBLE=% (expect 0)', n;
  select count(*) into n from receipt_submissions;
  raise notice 'ANON_RECEIPTS_VISIBLE=% (expect 0)', n;
  select count(*) into n from newsletter;
  raise notice 'ANON_NEWSLETTER_VISIBLE=% (expect 0)', n;
end $$;

\echo '== 4. PUBLIC TRACKING RPC — ZERO PII, NO ENUMERATION =='
do $$
declare j jsonb; has_pii boolean;
begin
  select public.get_order_tracking('CV-2027-TEST01') into j;
  has_pii := j ?| array['customerEmail','customerName','customerPhone','shippingAddress'];
  raise notice 'TRACKING_FOUND=% PII_LEAKED=% (expect t / f)', j is not null, has_pii;
  select public.get_order_tracking('CV-9999-NOPE') into j;
  raise notice 'TRACKING_UNKNOWN_IS_NULL=% (expect t)', j is null;
end $$;

\echo '== 5. IDEMPOTENT REPLAY (same key -> same order, no duplicate) =='
do $$
declare row record;
begin
  select * into row from public.place_order('{
    "orderCode":"CV-2027-TEST01","idempotencyKey":"idem-test-00000001",
    "customerName":"Ana Lopez","customerEmail":"ana@correo.es","customerPhone":"+34600111222",
    "shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid",
    "shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123",
    "items":[{"productId":"prod-01","quantity":2}]}'::jsonb);
  raise notice 'REPLAY code=% total=% (expect same CV-2027-TEST01 / 200.00)', row.order_code, row.total;
end $$;

\echo '== 6. SERVER-SIDE GUARDS (each must raise) =='
do $$
begin
  perform public.place_order('{"orderCode":"BAD","idempotencyKey":"idem-test-00000003","customerName":"A","customerEmail":"a@b.es","customerPhone":"123","shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid","shippingPostalCode":"28001","shippingAddress":"Calle 1","items":[{"productId":"prod-01","quantity":1}]}'::jsonb);
  raise notice 'UNEXPECTED bad-code accepted';
exception when others then
  raise notice 'EXPECTED bad-code -> %', sqlerrm;
end $$;
do $$
begin
  perform public.place_order('{"orderCode":"CV-2027-TEST03","idempotencyKey":"idem-test-00000004","customerName":"Ana Lopez","customerEmail":"ana@correo.es","customerPhone":"+34600111222","shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid","shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123","items":[{"productId":"prod-02","quantity":1}]}'::jsonb);
  raise notice 'UNEXPECTED unpublished product accepted';
exception when others then
  raise notice 'EXPECTED unpublished product -> %', sqlerrm;
end $$;
do $$
begin
  perform public.place_order('{"orderCode":"CV-2027-TEST04","idempotencyKey":"idem-test-00000005","customerName":"Ana Lopez","customerEmail":"ana@correo.es","customerPhone":"+34600111222","shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid","shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123","items":[{"productId":"prod-01","quantity":99}]}'::jsonb);
  raise notice 'UNEXPECTED oversell accepted';
exception when others then
  raise notice 'EXPECTED oversell -> %', sqlerrm;
end $$;
do $$
begin
  perform public.place_order('{"orderCode":"CV-2027-TEST05","idempotencyKey":"idem-test-00000006","customerName":"Ana Lopez","customerEmail":"ana@correo.es","customerPhone":"+34600111222","shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid","shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123","promoCode":"FAKEPROMO","items":[{"productId":"prod-01","quantity":1}]}'::jsonb);
  raise notice 'UNEXPECTED fake promo accepted';
exception when others then
  raise notice 'EXPECTED fake promo -> %', sqlerrm;
end $$;
do $$
begin
  -- 1 x 100 = 100 < 150 minimum for CASAVERA10
  perform public.place_order('{"orderCode":"CV-2027-TEST06","idempotencyKey":"idem-test-00000007","customerName":"Ana Lopez","customerEmail":"ana@correo.es","customerPhone":"+34600111222","shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid","shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123","promoCode":"CASAVERA10","items":[{"productId":"prod-01","quantity":1}]}'::jsonb);
  raise notice 'UNEXPECTED promo below minimum accepted';
exception when others then
  raise notice 'EXPECTED promo below minimum -> %', sqlerrm;
end $$;
do $$
begin
  perform public.place_order('{"orderCode":"CV-2027-TEST07","idempotencyKey":"idem-test-00000008","customerName":"Ana Lopez","customerEmail":"bad-email","customerPhone":"+34600111222","shippingCountry":"Espana","shippingProvince":"Madrid","shippingCity":"Madrid","shippingPostalCode":"28001","shippingAddress":"Calle Falsa 123","items":[{"productId":"prod-01","quantity":1}]}'::jsonb);
  raise notice 'UNEXPECTED bad email accepted';
exception when others then
  raise notice 'EXPECTED bad email -> %', sqlerrm;
end $$;

\echo '== 7. GUEST CANNOT WRITE PROTECTED TABLES DIRECTLY (RLS) =='
do $$
begin
  insert into reviews (id, product_id, author_name, rating, comment, approved)
  values ('rev-hack', 'prod-01', 'Ana', 5, 'Muy bien', true);
  raise notice 'UNEXPECTED self-approved review';
exception when others then
  raise notice 'EXPECTED self-approved review -> %', sqlerrm;
end $$;
do $$
begin
  insert into newsletter (id, email, consent) values ('sub-hack', 'ok@correo.es', false);
  raise notice 'UNEXPECTED newsletter without consent';
exception when others then
  raise notice 'EXPECTED newsletter without consent -> %', sqlerrm;
end $$;
do $$
declare affected integer;
begin
  -- No UPDATE policy for anon: RLS filters to 0 rows (no exception raised).
  update order_tracking set payment_status = 'pago_confirmado';
  get diagnostics affected = row_count;
  if affected = 0 then
    raise notice 'EXPECTED tracking update denied for guest (0 rows)';
  else
    raise notice 'UNEXPECTED tracking update affected % rows', affected;
  end if;
end $$;
do $$
begin
  insert into audit_logs (id, actor_email, action, entity_type, entity_id, details)
  values ('aud-hack', 'hacker@evil.es', 'hack', 'x', 'y', 'z');
  raise notice 'UNEXPECTED audit insert';
exception when others then
  raise notice 'EXPECTED audit insert -> %', sqlerrm;
end $$;
do $$
begin
  insert into newsletter (id, email, consent) values ('sub-ok', 'ok@correo.es', true);
  raise notice 'NEWSLETTER_OK (expect notice)';
exception when others then
  raise notice 'UNEXPECTED newsletter error -> %', sqlerrm;
end $$;

\echo '== 8. ADMIN FLOW (authenticated + admins row) =='
reset role;
insert into auth.users (id, email, raw_user_meta_data) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'admin@test.es', '{}');
insert into admins (id, email, name, role, active) values
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'admin@test.es', 'Admin Test', 'superadmin', true);
set role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', false);
do $$
declare n bigint;
begin
  select count(*) into n from orders;
  raise notice 'ADMIN_ORDERS_VISIBLE=% (expect 2)', n;
end $$;
do $$
declare oid text;
begin
  select id into oid from orders where order_code = 'CV-2027-TEST01';
  perform public.admin_update_order_status(oid, 'pago_confirmado', 'preparando', null, null, null, null, true);
  raise notice 'ADMIN_STATUS_OK';
end $$;
do $$
declare s integer; st text;
begin
  select stock into s from products where id = 'prod-01';
  raise notice 'STOCK_AFTER_DEDUCT=% (expect 3)', s;
  select payment_status into st from order_tracking where order_code = 'CV-2027-TEST01';
  raise notice 'TRACKING_STATUS=% (expect pago_confirmado)', st;
end $$;
do $$
declare n bigint;
begin
  select count(*) into n from audit_logs;
  raise notice 'AUDIT_ROWS=% (expect 1)', n;
end $$;

\echo '== 9. IMMUTABILITY (RLS row filtering as admin + trigger guards as postgres) =='
-- As authenticated admin there is no UPDATE/DELETE policy on orders or
-- audit_logs: PostgreSQL RLS silently filters to 0 rows (no exception).
do $$
declare affected integer;
begin
  update audit_logs set action = 'hack';
  get diagnostics affected = row_count;
  if affected = 0 then raise notice 'EXPECTED audit update denied for admin (0 rows)';
  else raise notice 'UNEXPECTED audit update affected % rows', affected; end if;
end $$;
do $$
declare affected integer;
begin
  delete from audit_logs;
  get diagnostics affected = row_count;
  if affected = 0 then raise notice 'EXPECTED audit delete denied for admin (0 rows)';
  else raise notice 'UNEXPECTED audit delete affected % rows', affected; end if;
end $$;
do $$
declare oid text; affected integer;
begin
  select id into oid from orders where order_code = 'CV-2027-TEST02';
  update orders set order_code = 'CV-2027-HACK' where id = oid;
  get diagnostics affected = row_count;
  if affected = 0 then raise notice 'EXPECTED order_code update denied for admin (0 rows)';
  else raise notice 'UNEXPECTED order_code update affected % rows', affected; end if;
end $$;
-- As postgres (RLS bypassed): the BEFORE triggers must actually fire.
reset role;
do $$
begin
  update audit_logs set action = 'hack';
  raise notice 'UNEXPECTED audit update allowed (postgres)';
exception when others then
  raise notice 'EXPECTED audit update trigger -> %', sqlerrm;
end $$;
do $$
begin
  delete from audit_logs;
  raise notice 'UNEXPECTED audit delete allowed (postgres)';
exception when others then
  raise notice 'EXPECTED audit delete trigger -> %', sqlerrm;
end $$;
do $$
declare oid text;
begin
  select id into oid from orders where order_code = 'CV-2027-TEST02';
  update orders set order_code = 'CV-2027-HACK' where id = oid;
  raise notice 'UNEXPECTED order_code update allowed (postgres)';
exception when others then
  raise notice 'EXPECTED order_code trigger -> %', sqlerrm;
end $$;
set role authenticated;
select set_config('request.jwt.claim.sub', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', false);

\echo '== 10. NON-ADMIN IS FORBIDDEN EVERYTHING =='
select set_config('request.jwt.claim.sub', 'cccccccc-cccc-cccc-cccc-cccccccccccc', false);
do $$
declare oid text; n bigint;
begin
  select id into oid from orders where order_code = 'CV-2027-TEST02';
  perform public.admin_update_order_status(oid, 'pago_confirmado', 'pendiente');
  raise notice 'UNEXPECTED non-admin RPC access';
exception when others then
  raise notice 'EXPECTED non-admin RPC -> %', sqlerrm;
end $$;
do $$
declare n bigint;
begin
  select count(*) into n from orders;
  raise notice 'NONADMIN_ORDERS_VISIBLE=% (expect 0)', n;
end $$;
do $$
declare affected integer; p numeric;
begin
  update products set price = 0.01 where id = 'prod-01';
  get diagnostics affected = row_count;
  select price into p from products where id = 'prod-01';
  if affected = 0 and p = 100 then
    raise notice 'EXPECTED non-admin product update denied (price intact)';
  else
    raise notice 'UNEXPECTED non-admin product update affected=% price=%', affected, p;
  end if;
end $$;
do $$
declare affected integer;
begin
  update settings set data = '{"storeName":"HACKED"}'::jsonb where key = 'general';
  get diagnostics affected = row_count;
  if affected = 0 then
    raise notice 'EXPECTED non-admin settings update denied (0 rows)';
  else
    raise notice 'UNEXPECTED non-admin settings update affected % rows', affected;
  end if;
end $$;

\echo '== 11. ANON VALID WRITES (review pending + newsletter dup) =='
reset role;
set role anon;
select set_config('request.jwt.claim.sub', '', false);
do $$
begin
  insert into reviews (id, product_id, author_name, rating, comment, approved)
  values ('rev-ok', 'prod-01', 'Ana Lopez', 5, 'Excelente freidora', false);
  raise notice 'REVIEW_INSERT_OK (expect notice)';
exception when others then
  raise notice 'UNEXPECTED review error -> %', sqlerrm;
end $$;
do $$
begin
  insert into newsletter (id, email, consent) values ('sub-dup', 'ok@correo.es', true);
  raise notice 'UNEXPECTED duplicate newsletter accepted';
exception when others then
  raise notice 'EXPECTED duplicate newsletter -> %', sqlerrm;
end $$;

\echo '== 12. STORAGE BUCKET CREATED PRIVATE =='
reset role;
do $$
declare p boolean; lim bigint;
begin
  select public, file_size_limit into p, lim from storage.buckets where id = 'receipts';
  raise notice 'BUCKET public=% (expect f) size_limit=% (expect 10485760)', p, lim;
end $$;

reset role;
\echo '== SMOKE TEST COMPLETE =='
