-- ============================================================================
-- CASAVERA — Supabase initial schema (migrated from Firestore)
-- ============================================================================
-- Reproduces the security model formerly enforced by firestore.rules:
--   * Default deny: RLS is enabled on every table; there are no implicit
--     policies. Anything not explicitly allowed is PERMISSION_DENIED.
--   * No auto-confirmation of payment: only an administrator (through the
--     admin_update_order_status RPC) can set 'pago_confirmado'. Guest flows
--     are limited to 'justificante_recibido'.
--   * PII isolation: orders / newsletter are never readable by the public.
--     Order tracking uses order_tracking (zero PII) through the
--     get_order_tracking RPC (exact code lookup, no enumeration).
--   * Admin identity: admins table + automatic bootstrap of the owner
--     account (gracaonesim@gmail.com) via trigger on auth.users.
--   * Immutable audit trail: triggers block UPDATE/DELETE on audit_logs.
--   * Server-side pricing: place_order recomputes every total from the
--     catalog and the promotions table — client-sent prices are ignored.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

create table public.categories (
  id          text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  name        text not null check (char_length(name) between 2 and 80),
  slug        text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  description text check (description is null or char_length(description) <= 300),
  image_url   text check (image_url is null or char_length(image_url) <= 400),
  sort_order  integer not null default 0,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);

create table public.products (
  id                text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  sku               text not null unique check (sku ~ '^[A-Z0-9-]{3,40}$'),
  name              text not null check (char_length(name) between 2 and 140),
  brand             text check (brand is null or char_length(brand) <= 80),
  model             text check (model is null or char_length(model) <= 80),
  category_id       text not null references public.categories(id) on delete restrict,
  short_description text check (short_description is null or char_length(short_description) <= 260),
  long_description  text check (long_description is null or char_length(long_description) <= 2000),
  price             numeric(10,2) not null check (price > 0 and price <= 100000),
  previous_price    numeric(10,2) check (previous_price is null or (previous_price >= 0 and previous_price <= 100000)),
  stock             integer not null check (stock >= 0 and stock <= 100000),
  weight_kg         numeric(6,3) check (weight_kg is null or (weight_kg >= 0 and weight_kg <= 1000)),
  dimensions        text check (dimensions is null or char_length(dimensions) <= 100),
  availability      text not null check (availability in ('en_stock', 'pocas_unidades', 'agotado')),
  published         boolean not null default false,
  featured          boolean not null default false,
  is_new            boolean not null default false,
  is_offer          boolean not null default false,
  image_url         text not null check (char_length(image_url) <= 400),
  gallery           jsonb not null default '[]'::jsonb check (jsonb_typeof(gallery) = 'array' and jsonb_array_length(gallery) <= 8),
  specs             jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array' and jsonb_array_length(specs) <= 20),
  related_ids       jsonb not null default '[]'::jsonb check (jsonb_typeof(related_ids) = 'array' and jsonb_array_length(related_ids) <= 10),
  updated_at        timestamptz not null default now()
);

create index products_category_idx on public.products (category_id) where published = true;
create index products_published_idx on public.products (sku) where published = true;

create table public.promotions (
  id             text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  code           text not null unique check (code ~ '^[A-Z0-9\-]{3,32}$'),
  description    text check (description is null or char_length(description) <= 200),
  discount_type  text not null check (discount_type in ('percent', 'fixed')),
  discount_value numeric(10,2) not null check (discount_value > 0 and discount_value <= 5000),
  min_subtotal   numeric(10,2) not null check (min_subtotal >= 0 and min_subtotal <= 100000),
  active         boolean not null default true,
  expires_at     text check (expires_at is null or char_length(expires_at) <= 40),
  updated_at     timestamptz not null default now()
);

-- Key/value store for the two configuration documents ('bank' and 'general').
-- The JSON payloads keep the same camelCase shape as the Firestore documents.
create table public.settings (
  key        text primary key check (key in ('bank', 'general')),
  data       jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id                   text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  order_code           text not null unique check (order_code ~ '^CV-[0-9A-Z-]{3,28}$'),
  idempotency_key      text not null unique check (idempotency_key ~ '^[A-Za-z0-9_-]{8,128}$'),
  customer_uid         text,
  customer_name        text not null check (char_length(customer_name) between 2 and 120),
  customer_email       text not null check (customer_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  customer_phone       text not null check (char_length(customer_phone) between 6 and 40),
  shipping_country     text not null check (char_length(shipping_country) between 2 and 60),
  shipping_province    text not null check (char_length(shipping_province) between 2 and 80),
  shipping_city        text not null check (char_length(shipping_city) between 2 and 80),
  shipping_postal_code text not null check (char_length(shipping_postal_code) between 3 and 20),
  shipping_address     text not null check (char_length(shipping_address) between 4 and 240),
  shipping_notes       text check (shipping_notes is null or char_length(shipping_notes) <= 400),
  promo_code           text check (promo_code is null or char_length(promo_code) <= 32),
  items                jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 30),
  subtotal             numeric(10,2) not null check (subtotal > 0 and subtotal <= 500000),
  shipping_fee         numeric(8,2)  not null check (shipping_fee >= 0 and shipping_fee <= 500),
  discount             numeric(10,2) not null check (discount >= 0 and discount <= 50000),
  total                numeric(10,2) not null check (total > 0 and total <= 500000),
  payment_method       text not null default 'transferencia_bancaria' check (payment_method = 'transferencia_bancaria'),
  payment_status       text not null default 'pendiente_de_pago' check (payment_status in (
    'pendiente_de_pago', 'justificante_recibido', 'pago_en_revision',
    'pago_confirmado', 'pago_rechazado', 'reembolso_pendiente', 'reembolsado'
  )),
  shipping_status      text not null default 'pendiente' check (shipping_status in (
    'pendiente', 'preparando', 'enviado', 'entregado', 'cancelado'
  )),
  tracking_number      text check (tracking_number is null or char_length(tracking_number) <= 80),
  internal_notes       text check (internal_notes is null or char_length(internal_notes) <= 1000),
  receipt_uploaded     boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index orders_customer_email_idx on public.orders (lower(customer_email));
create index orders_payment_status_idx on public.orders (payment_status);

-- Public tracking projection: ZERO PII. No select policy — read only through
-- the get_order_tracking RPC with an exact, validated order code.
create table public.order_tracking (
  order_code      text primary key check (order_code ~ '^CV-[0-9A-Z-]{3,28}$'),
  order_id        text not null,
  items_summary   jsonb not null check (jsonb_typeof(items_summary) = 'array' and jsonb_array_length(items_summary) between 1 and 30),
  total           numeric(10,2) not null check (total > 0 and total <= 500000),
  payment_status  text not null check (payment_status in (
    'pendiente_de_pago', 'justificante_recibido', 'pago_en_revision',
    'pago_confirmado', 'pago_rechazado', 'reembolso_pendiente', 'reembolsado'
  )),
  shipping_status text not null check (shipping_status in (
    'pendiente', 'preparando', 'enviado', 'entregado', 'cancelado'
  )),
  tracking_number text check (tracking_number is null or char_length(tracking_number) <= 80),
  receipt_uploaded boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.receipt_submissions (
  id                 text primary key check (id ~ '^[a-zA-Z0-9_-]{1,180}$'),
  order_id           text not null references public.orders(id) on delete cascade,
  order_code         text not null check (order_code ~ '^CV-[0-9A-Z-]{3,28}$'),
  storage_key        text not null unique check (storage_key ~ '^[a-f0-9-]{20,80}\.(jpg|png|pdf)$'),
  original_file_name text not null check (char_length(original_file_name) between 1 and 200),
  mime_type          text not null check (mime_type in ('image/jpeg', 'image/png', 'application/pdf')),
  file_size          bigint not null check (file_size > 0 and file_size <= 10485760),
  transfer_date      text not null check (transfer_date ~ '^\d{4}-\d{2}-\d{2}$'),
  transfer_amount    numeric(10,2) not null check (transfer_amount > 0 and transfer_amount <= 500000),
  sender_name        text check (sender_name is null or char_length(sender_name) <= 120),
  transfer_reference text not null check (char_length(transfer_reference) between 2 and 120),
  review_status      text not null check (review_status in (
    'justificante_recibido', 'pago_en_revision', 'pago_confirmado', 'pago_rechazado'
  )),
  admin_comment      text check (admin_comment is null or char_length(admin_comment) <= 500),
  created_at         timestamptz not null default now()
);

create index receipt_submissions_order_idx on public.receipt_submissions (order_code);
create index receipt_submissions_review_idx on public.receipt_submissions (review_status);

create table public.reviews (
  id          text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  product_id  text not null references public.products(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 2 and 80),
  rating      integer not null check (rating between 1 and 5),
  comment     text not null check (char_length(comment) between 4 and 800),
  approved    boolean not null default false,
  created_at  timestamptz not null default now()
);

create index reviews_product_idx on public.reviews (product_id) where approved = true;

create table public.newsletter (
  id         text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  email      text not null unique check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  consent    boolean not null check (consent = true),
  created_at timestamptz not null default now()
);

-- Admin allowlist. `id` holds an auth user id (text so an admin can be
-- pre-registered before the user ever signs in). is_admin() compares it
-- against auth.uid().
create table public.admins (
  id         text primary key check (char_length(id) between 1 and 128),
  email      text not null unique check (email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  name       text not null check (char_length(name) between 2 and 100),
  role       text not null default 'admin' check (role in ('superadmin', 'admin', 'operaciones')),
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

-- Immutable audit trail (UPDATE/DELETE blocked by trigger below).
create table public.audit_logs (
  id          text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  actor_email text not null check (actor_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  action      text not null check (char_length(action) between 2 and 120),
  entity_type text not null check (char_length(entity_type) between 2 and 60),
  entity_id   text not null check (char_length(entity_id) between 1 and 128),
  details     text not null default '' check (char_length(details) <= 600),
  created_at  timestamptz not null default now()
);

create index audit_logs_created_idx on public.audit_logs (created_at desc);

create table public.email_notifications (
  id              text primary key check (id ~ '^[a-zA-Z0-9_-]{1,128}$'),
  order_code      text not null check (char_length(order_code) between 4 and 32),
  event           text not null check (event in (
    'pedido_creado', 'instrucciones_pago_enviadas', 'justificante_recibido',
    'pago_confirmado', 'pago_rechazado', 'pedido_preparado',
    'pedido_enviado', 'pedido_entregado', 'pedido_cancelado'
  )),
  recipient_email text not null check (recipient_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject         text not null check (char_length(subject) between 2 and 200),
  status          text not null check (status in ('enviado', 'registrado', 'error')),
  created_at      timestamptz not null default now()
);

create index email_notifications_created_idx on public.email_notifications (created_at desc);

-- ----------------------------------------------------------------------------
-- 2. Helper functions
-- ----------------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.admins a
    where a.id = (auth.uid())::text
      and a.active = true
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. Immutability guards (mirrors the former Firestore rules)
-- ----------------------------------------------------------------------------

create or replace function public.guard_audit_logs_immutable()
returns trigger
language plpgsql
as $$
begin
  raise exception 'AUDIT_LOGS_IMMUTABLE';
end;
$$;

create trigger audit_logs_immutable_guard
  before update or delete on public.audit_logs
  for each row execute function public.guard_audit_logs_immutable();

create or replace function public.guard_orders_immutable_fields()
returns trigger
language plpgsql
as $$
begin
  if new.order_code is distinct from old.order_code
     or new.idempotency_key is distinct from old.idempotency_key
     or new.created_at is distinct from old.created_at then
    raise exception 'ORDER_FIELDS_IMMUTABLE';
  end if;
  return new;
end;
$$;

create trigger orders_immutable_guard
  before update on public.orders
  for each row execute function public.guard_orders_immutable_fields();

create or replace function public.guard_reviews_immutable_fields()
returns trigger
language plpgsql
as $$
begin
  if new.product_id is distinct from old.product_id
     or new.author_name is distinct from old.author_name
     or new.rating is distinct from old.rating
     or new.comment is distinct from old.comment
     or new.created_at is distinct from old.created_at then
    raise exception 'REVIEW_FIELDS_IMMUTABLE';
  end if;
  return new;
end;
$$;

create trigger reviews_immutable_guard
  before update on public.reviews
  for each row execute function public.guard_reviews_immutable_fields();

create or replace function public.guard_receipts_immutable_fields()
returns trigger
language plpgsql
as $$
begin
  if new.order_id is distinct from old.order_id
     or new.order_code is distinct from old.order_code
     or new.storage_key is distinct from old.storage_key
     or new.original_file_name is distinct from old.original_file_name
     or new.mime_type is distinct from old.mime_type
     or new.file_size is distinct from old.file_size
     or new.transfer_date is distinct from old.transfer_date
     or new.transfer_amount is distinct from old.transfer_amount
     or new.transfer_reference is distinct from old.transfer_reference
     or new.created_at is distinct from old.created_at then
    raise exception 'RECEIPT_FIELDS_IMMUTABLE';
  end if;
  return new;
end;
$$;

create trigger receipts_immutable_guard
  before update on public.receipt_submissions
  for each row execute function public.guard_receipts_immutable_fields();

-- ----------------------------------------------------------------------------
-- 4. updated_at maintenance
-- ----------------------------------------------------------------------------

create trigger categories_touch_updated_at before update on public.categories
  for each row execute function public.touch_updated_at();
create trigger products_touch_updated_at before update on public.products
  for each row execute function public.touch_updated_at();
create trigger promotions_touch_updated_at before update on public.promotions
  for each row execute function public.touch_updated_at();
create trigger settings_touch_updated_at before update on public.settings
  for each row execute function public.touch_updated_at();
create trigger orders_touch_updated_at before update on public.orders
  for each row execute function public.touch_updated_at();
create trigger order_tracking_touch_updated_at before update on public.order_tracking
  for each row execute function public.touch_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Owner bootstrap (bootstrapped superadmin)
-- ----------------------------------------------------------------------------

create or replace function public.bootstrap_owner_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(new.email) = 'gracaonesim@gmail.com' then
    insert into public.admins (id, email, name, role, active)
    values (
      new.id::text,
      new.email,
      coalesce(nullif(btrim(new.raw_user_meta_data->>'full_name'), ''), 'Administrador CASAVERA'),
      'superadmin',
      true
    )
    on conflict (id) do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created_admin
  after insert on auth.users
  for each row execute function public.bootstrap_owner_admin();

-- ----------------------------------------------------------------------------
-- 6. RPC — guest checkout (SECURITY DEFINER, no direct table access needed)
-- ----------------------------------------------------------------------------

-- Creates the order + the zero-PII tracking projection atomically.
-- ALL money values are recomputed server-side from products/promotions/settings:
-- the client-sent subtotal/discount/total fields are ignored entirely.
create or replace function public.place_order(payload jsonb)
returns table (order_id text, order_code text, total numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code         text;
  v_idem         text;
  v_items        jsonb;
  v_item         jsonb;
  v_uid          text;
  v_subtotal     numeric := 0;
  v_discount     numeric := 0;
  v_shipping     numeric := 0;
  v_after_disc   numeric;
  v_total        numeric;
  v_qty          integer;
  v_price        numeric;
  v_stock        integer;
  v_prod_name    text;
  v_prod_sku     text;
  v_prod_img     text;
  v_trusted      jsonb := '[]'::jsonb;
  v_promo_code   text;
  v_promo        record;
  v_ship_fee     numeric;
  v_free_thr     numeric;
  v_settings     jsonb;
  v_existing_id    text;
  v_existing_code  text;
  v_existing_total numeric;
  v_order_id     text;
begin
  v_idem  := btrim(coalesce(payload->>'idempotencyKey', ''));
  v_code  := upper(btrim(coalesce(payload->>'orderCode', '')));
  -- NOTE: -> (jsonb) not ->> (text): coalesce(text, jsonb) has no common type.
  v_items := coalesce(payload->'items', '[]'::jsonb);

  if v_idem !~ '^[A-Za-z0-9_-]{8,128}$' then
    raise exception 'INVALID_IDEMPOTENCY_KEY';
  end if;
  if v_code !~ '^CV-[0-9A-Z-]{3,28}$' then
    raise exception 'INVALID_ORDER_CODE';
  end if;
  -- Split checks: jsonb_array_length() raises on non-arrays and AND/OR
  -- evaluation order is not guaranteed, so guard typeof first.
  if jsonb_typeof(v_items) <> 'array' then
    raise exception 'INVALID_ITEMS';
  end if;
  if jsonb_array_length(v_items) < 1 or jsonb_array_length(v_items) > 30 then
    raise exception 'INVALID_ITEMS';
  end if;

  -- Idempotent replay: the same idempotency key returns the existing order.
  -- Dedicated variables: a no-row SELECT INTO would otherwise null v_code.
  select o.id, o.order_code, o.total
    into v_existing_id, v_existing_code, v_existing_total
    from public.orders o
   where o.idempotency_key = v_idem
   limit 1;
  if v_existing_id is not null then
    return query select v_existing_id, v_existing_code, v_existing_total;
    return;
  end if;

  -- Customer & shipping fields (same bounds as the former Firestore rules)
  if char_length(btrim(coalesce(payload->>'customerName', ''))) not between 2 and 120 then
    raise exception 'INVALID_CUSTOMER_NAME';
  end if;
  if btrim(coalesce(payload->>'customerEmail', '')) !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'INVALID_CUSTOMER_EMAIL';
  end if;
  if char_length(btrim(coalesce(payload->>'customerPhone', ''))) not between 6 and 40 then
    raise exception 'INVALID_CUSTOMER_PHONE';
  end if;
  if char_length(btrim(coalesce(payload->>'shippingCountry', ''))) not between 2 and 60 then
    raise exception 'INVALID_SHIPPING_COUNTRY';
  end if;
  if char_length(btrim(coalesce(payload->>'shippingProvince', ''))) not between 2 and 80 then
    raise exception 'INVALID_SHIPPING_PROVINCE';
  end if;
  if char_length(btrim(coalesce(payload->>'shippingCity', ''))) not between 2 and 80 then
    raise exception 'INVALID_SHIPPING_CITY';
  end if;
  if char_length(btrim(coalesce(payload->>'shippingPostalCode', ''))) not between 3 and 20 then
    raise exception 'INVALID_SHIPPING_POSTAL_CODE';
  end if;
  if char_length(btrim(coalesce(payload->>'shippingAddress', ''))) not between 4 and 240 then
    raise exception 'INVALID_SHIPPING_ADDRESS';
  end if;
  if payload->>'shippingNotes' is not null
     and char_length(payload->>'shippingNotes') > 400 then
    raise exception 'INVALID_SHIPPING_NOTES';
  end if;

  -- Server-side pricing: trust ONLY the catalog.
  for v_item in
    select value from jsonb_array_elements(v_items)
  loop
    if jsonb_typeof(v_item) <> 'object'
       or not (v_item ? 'productId' and v_item ? 'quantity') then
      raise exception 'INVALID_ITEM';
    end if;
    begin
      v_qty := (v_item->>'quantity')::integer;
    exception when others then
      raise exception 'INVALID_ITEM_QUANTITY';
    end;
    if v_qty is null or v_qty < 1 or v_qty > 1000 then
      raise exception 'INVALID_ITEM_QUANTITY';
    end if;

    select p.price, p.stock, p.name, p.sku, p.image_url
      into v_price, v_stock, v_prod_name, v_prod_sku, v_prod_img
      from public.products p
     where p.id = (v_item->>'productId')
       and p.published = true;
    if not found then
      raise exception 'INVALID_ITEM_PRODUCT';
    end if;
    if v_stock < v_qty then
      raise exception 'INSUFFICIENT_STOCK';
    end if;

    v_subtotal := v_subtotal + v_price * v_qty;
    v_trusted := v_trusted || jsonb_build_object(
      'productId', v_item->>'productId',
      'sku',       v_prod_sku,
      'name',      v_prod_name,
      'price',     v_price,
      'quantity',  v_qty,
      'imageUrl',  v_prod_img
    );
  end loop;
  v_subtotal := round(v_subtotal, 2);

  -- Shipping configuration
  select s.data into v_settings from public.settings s where s.key = 'general';
  v_ship_fee := coalesce((v_settings->>'shippingFee')::numeric, 6.9);
  v_free_thr := coalesce((v_settings->>'freeShippingThreshold')::numeric, 120);

  -- Promotion validation (server-side, never trust the client)
  v_promo_code := upper(btrim(coalesce(payload->>'promoCode', '')));
  if v_promo_code <> '' then
    select pr.* into v_promo
      from public.promotions pr
     where pr.code = v_promo_code
       and pr.active = true
     limit 1;
    if not found then
      raise exception 'INVALID_PROMO_CODE';
    end if;
    -- Nested IFs guarantee the regex guard is evaluated before the ::date cast.
    if v_promo.expires_at is not null
       and v_promo.expires_at ~ '^\d{4}-\d{2}-\d{2}$' then
      if v_promo.expires_at::date < current_date then
        raise exception 'EXPIRED_PROMO_CODE';
      end if;
    end if;
    if v_subtotal < v_promo.min_subtotal then
      raise exception 'PROMO_MIN_SUBTOTAL';
    end if;
    if v_promo.discount_type = 'percent' then
      v_discount := round(v_subtotal * least(100, greatest(0, v_promo.discount_value)) / 100, 2);
    else
      v_discount := least(v_subtotal, greatest(0, v_promo.discount_value));
    end if;
  end if;

  v_after_disc := greatest(0, v_subtotal - v_discount);
  if v_after_disc = 0 or v_after_disc >= v_free_thr then
    v_shipping := 0;
  else
    v_shipping := greatest(0, v_ship_fee);
  end if;
  v_total := round(v_after_disc + v_shipping, 2);

  if v_total <= 0 or v_total > 500000 then
    raise exception 'INVALID_TOTAL';
  end if;

  v_uid := auth.uid()::text;
  v_order_id := 'ord-' || to_char(now(), 'YYYYMMDDHH24MISS') || '-'
                || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

  insert into public.orders (
    id, order_code, idempotency_key, customer_uid,
    customer_name, customer_email, customer_phone,
    shipping_country, shipping_province, shipping_city,
    shipping_postal_code, shipping_address, shipping_notes, promo_code,
    items, subtotal, shipping_fee, discount, total,
    payment_method, payment_status, shipping_status, receipt_uploaded
  ) values (
    v_order_id, v_code, v_idem, nullif(v_uid, ''),
    btrim(payload->>'customerName'),
    lower(btrim(payload->>'customerEmail')),
    btrim(payload->>'customerPhone'),
    btrim(payload->>'shippingCountry'),
    btrim(payload->>'shippingProvince'),
    btrim(payload->>'shippingCity'),
    btrim(payload->>'shippingPostalCode'),
    btrim(payload->>'shippingAddress'),
    nullif(btrim(coalesce(payload->>'shippingNotes', '')), ''),
    nullif(v_promo_code, ''),
    v_trusted, v_subtotal, v_shipping, v_discount, v_total,
    'transferencia_bancaria', 'pendiente_de_pago', 'pendiente', false
  );

  insert into public.order_tracking (
    order_code, order_id, items_summary, total,
    payment_status, shipping_status, receipt_uploaded
  )
  select
    v_code,
    v_order_id,
    (select jsonb_agg(jsonb_build_object(
       'name',     (i.value->>'name'),
       'quantity', (i.value->>'quantity'),
       'price',    (i.value->>'price')
     )) from jsonb_array_elements(v_trusted) i),
    v_total,
    'pendiente_de_pago', 'pendiente', false;

  return query select v_order_id, v_code, v_total;
end;
$$;

-- Public order lookup: exact validated code only, zero PII, no enumeration.
create or replace function public.get_order_tracking(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when upper(btrim(coalesce(p_code, ''))) !~ '^CV-[0-9A-Z-]{3,28}$' then null
    else (
      select jsonb_build_object(
        'orderCode',       t.order_code,
        'orderId',         t.order_id,
        'itemsSummary',    t.items_summary,
        'total',           t.total,
        'paymentStatus',   t.payment_status,
        'shippingStatus',  t.shipping_status,
        'trackingNumber',  t.tracking_number,
        'receiptUploaded', t.receipt_uploaded,
        'createdAt',       t.created_at,
        'updatedAt',       t.updated_at
      )
      from public.order_tracking t
     where t.order_code = upper(btrim(p_code))
     limit 1
    )
  end;
$$;

-- ----------------------------------------------------------------------------
-- 7. RPC — admin order lifecycle (the ONLY way to confirm/reject a payment)
-- ----------------------------------------------------------------------------

create or replace function public.admin_update_order_status(
  p_order_id        text,
  p_payment_status  text,
  p_shipping_status text,
  p_tracking_number text    default null,
  p_internal_notes  text    default null,
  p_receipt_id      text    default null,
  p_admin_comment   text    default null,
  p_deduct_stock    boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order     public.orders%rowtype;
  v_actor     text;
  v_details   text;
begin
  if not public.is_admin() then
    raise exception 'FORBIDDEN';
  end if;
  if p_payment_status not in (
    'pendiente_de_pago', 'justificante_recibido', 'pago_en_revision',
    'pago_confirmado', 'pago_rechazado', 'reembolso_pendiente', 'reembolsado'
  ) then
    raise exception 'INVALID_PAYMENT_STATUS';
  end if;
  if p_shipping_status not in ('pendiente', 'preparando', 'enviado', 'entregado', 'cancelado') then
    raise exception 'INVALID_SHIPPING_STATUS';
  end if;

  -- Row-level serialization happens naturally: the UPDATE below takes a row
  -- lock inside this transaction (plpgsql forbids SELECT INTO ... FOR UPDATE).
  select * into v_order from public.orders where id = p_order_id;
  if not found then
    raise exception 'ORDER_NOT_FOUND';
  end if;

  select a.email into v_actor
    from public.admins a
   where a.id = (auth.uid())::text and a.active = true;

  update public.orders
     set payment_status = p_payment_status,
         shipping_status = p_shipping_status,
         tracking_number = case
           when p_tracking_number is not null and btrim(p_tracking_number) <> ''
             then left(btrim(p_tracking_number), 80)
             else tracking_number end,
         internal_notes = case
           when p_internal_notes is not null and btrim(p_internal_notes) <> ''
             then left(btrim(p_internal_notes), 1000)
             else internal_notes end
   where id = p_order_id;

  update public.order_tracking
     set payment_status = p_payment_status,
         shipping_status = p_shipping_status,
         tracking_number = case
           when p_tracking_number is not null and btrim(p_tracking_number) <> ''
             then left(btrim(p_tracking_number), 80)
             else tracking_number end
   where order_code = v_order.order_code;

  if p_receipt_id is not null
     and p_payment_status in ('pago_en_revision', 'pago_confirmado', 'pago_rechazado') then
    update public.receipt_submissions
       set review_status = p_payment_status,
           admin_comment = case
             when p_admin_comment is not null and btrim(p_admin_comment) <> ''
               then left(btrim(p_admin_comment), 500)
               else admin_comment end
     where id = p_receipt_id;
  end if;

  if p_deduct_stock then
    update public.products p
       set stock = greatest(0, p.stock - s.qty)
      from (
        select (item.value->>'productId') as pid,
               sum((item.value->>'quantity')::integer) as qty
        from jsonb_array_elements(v_order.items) as item
        group by (item.value->>'productId')
      ) s
     where p.id = s.pid;
  end if;

  v_details := left(
    'Pago: ' || p_payment_status || ', Entrega: ' || p_shipping_status
    || case
         when p_admin_comment is not null and btrim(p_admin_comment) <> ''
           then ' — ' || btrim(p_admin_comment)
           else ''
       end,
  600);

  insert into public.audit_logs (id, actor_email, action, entity_type, entity_id, details)
  values (
    'aud-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 16),
    coalesce(v_actor, 'sistema@casavera.es'),
    'Actualizar estado de pedido',
    'order',
    v_order.order_code,
    v_details
  );
end;
$$;

-- ----------------------------------------------------------------------------
-- 8. Row Level Security (default deny)
-- ----------------------------------------------------------------------------

alter table public.categories         enable row level security;
alter table public.products           enable row level security;
alter table public.promotions         enable row level security;
alter table public.settings           enable row level security;
alter table public.orders             enable row level security;
alter table public.order_tracking     enable row level security;
alter table public.receipt_submissions enable row level security;
alter table public.reviews            enable row level security;
alter table public.newsletter         enable row level security;
alter table public.admins             enable row level security;
alter table public.audit_logs         enable row level security;
alter table public.email_notifications enable row level security;

-- Categories: public reads active ones; admins manage all.
create policy categories_public_read on public.categories
  for select using (active = true or public.is_admin());
create policy categories_admin_insert on public.categories
  for insert to authenticated with check (public.is_admin());
create policy categories_admin_update on public.categories
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy categories_admin_delete on public.categories
  for delete to authenticated using (public.is_admin());

-- Products: public reads published ones; admins manage all.
create policy products_public_read on public.products
  for select using (published = true or public.is_admin());
create policy products_admin_insert on public.products
  for insert to authenticated with check (public.is_admin());
create policy products_admin_update on public.products
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy products_admin_delete on public.products
  for delete to authenticated using (public.is_admin());

-- Promotions: public may read active codes (needed at checkout); admins all.
create policy promotions_public_read on public.promotions
  for select using (active = true or public.is_admin());
create policy promotions_admin_insert on public.promotions
  for insert to authenticated with check (public.is_admin());
create policy promotions_admin_update on public.promotions
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy promotions_admin_delete on public.promotions
  for delete to authenticated using (public.is_admin());

-- Settings: public read (storefront needs bank + general config); admin write.
create policy settings_public_read on public.settings
  for select using (true);
create policy settings_admin_insert on public.settings
  for insert to authenticated with check (public.is_admin());
create policy settings_admin_update on public.settings
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Orders: PII — admins only. Creation goes through place_order (definer).
create policy orders_admin_read on public.orders
  for select to authenticated using (public.is_admin());

-- Order tracking: zero-PII projection — admins only for listing.
-- Public lookup goes through the get_order_tracking RPC.
create policy order_tracking_admin_read on public.order_tracking
  for select to authenticated using (public.is_admin());

-- Receipt submissions: admins only. Guest creation goes through the
-- receipt-upload Edge Function (service role) with its own validation.
create policy receipts_admin_read on public.receipt_submissions
  for select to authenticated using (public.is_admin());

-- Reviews: public reads approved ones; anyone may submit (unapproved);
-- admins moderate (guard trigger restricts changes to `approved`).
create policy reviews_public_read on public.reviews
  for select using (approved = true or public.is_admin());
create policy reviews_public_insert on public.reviews
  for insert to anon, authenticated with check (approved = false);
create policy reviews_admin_update on public.reviews
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy reviews_admin_delete on public.reviews
  for delete to authenticated using (public.is_admin());

-- Newsletter: anyone may subscribe with explicit consent; admins manage.
create policy newsletter_public_insert on public.newsletter
  for insert to anon, authenticated with check (consent = true);
create policy newsletter_admin_read on public.newsletter
  for select to authenticated using (public.is_admin());
create policy newsletter_admin_update on public.newsletter
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy newsletter_admin_delete on public.newsletter
  for delete to authenticated using (public.is_admin());

-- Admins: each user may read their own record (panel gating); admins manage.
create policy admins_self_or_admin_read on public.admins
  for select to authenticated using (id = (auth.uid())::text or public.is_admin());
create policy admins_admin_insert on public.admins
  for insert to authenticated with check (public.is_admin());
create policy admins_admin_update on public.admins
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy admins_admin_delete on public.admins
  for delete to authenticated using (public.is_admin());

-- Audit logs: admins read + insert only. UPDATE/DELETE are blocked by the
-- immutability trigger for EVERY role (including service_role).
create policy audit_logs_admin_read on public.audit_logs
  for select to authenticated using (public.is_admin());
create policy audit_logs_admin_insert on public.audit_logs
  for insert to authenticated with check (public.is_admin());

-- Email notifications: admins read. Writes happen only from the notify
-- Edge Function (service role).
create policy email_notifications_admin_read on public.email_notifications
  for select to authenticated using (public.is_admin());

-- ----------------------------------------------------------------------------
-- 9. Function grants (Postgres grants EXECUTE to PUBLIC by default)
-- ----------------------------------------------------------------------------

grant execute on function public.place_order(jsonb) to anon, authenticated;
grant execute on function public.get_order_tracking(text) to anon, authenticated;

revoke execute on function public.admin_update_order_status(text, text, text, text, text, text, text, boolean)
  from public, anon;
grant execute on function public.admin_update_order_status(text, text, text, text, text, text, text, boolean)
  to authenticated;

-- ----------------------------------------------------------------------------
-- 10. Private storage bucket for payment receipts
-- ----------------------------------------------------------------------------
-- No storage policies are defined: only the service role (Edge Functions)
-- can read/write. Admin previews go through the receipt-view Edge Function.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 10485760, array['image/jpeg', 'image/png', 'application/pdf'])
on conflict (id) do update
  set file_size_limit  = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types,
      public           = false;
