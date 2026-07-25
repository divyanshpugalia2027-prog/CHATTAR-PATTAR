-- ===========================================================================
-- CHATTAR PATTAR — Operations Dashboard
-- Supabase schema: tables, relationships, auto-pricing / auto-inventory logic,
-- Row Level Security, realtime, and brand-config seed.
--
-- HOW TO RUN:
--   1. Open your Supabase project -> SQL Editor -> New query.
--   2. Paste this entire file and click "Run".
--   3. It is safe to re-run (idempotent where practical).
-- ===========================================================================

-- Extensions -----------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- 0. Utility: updated_at auto-touch
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. Profiles (Users + roles)  — linked to Supabase Auth
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  role        text not null default 'admin'
              check (role in ('admin', 'sales', 'delivery')),
  created_at  timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Brand config: flavours + pricing
-- ---------------------------------------------------------------------------
create table if not exists public.flavours (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  slug        text not null unique,
  active      boolean not null default true,
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

-- Single-row pricing configuration (the 3-bundle repeating cycle).
create table if not exists public.pricing_config (
  id             int primary key default 1,
  bundle1_price  numeric not null default 220,
  bundle2_price  numeric not null default 400,
  bundle3_price  numeric not null default 600,
  currency       text not null default 'INR',
  updated_at     timestamptz not null default now(),
  constraint pricing_singleton check (id = 1)
);

drop trigger if exists trg_pricing_touch on public.pricing_config;
create trigger trg_pricing_touch before update on public.pricing_config
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 3. Customers (CRM)
-- ---------------------------------------------------------------------------
create sequence if not exists public.customer_seq start 1;

create table if not exists public.customers (
  id             uuid primary key default gen_random_uuid(),
  customer_code  text unique,
  name           text not null,
  phone          text,
  class          text,
  area           text,
  hostel         text,
  room_number    text,
  delivery_notes text,
  remarks        text,
  referred_by    uuid references public.customers(id) on delete set null,
  date_added     date not null default current_date,
  created_by     uuid references public.profiles(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create or replace function public.set_customer_code()
returns trigger language plpgsql as $$
begin
  if new.customer_code is null then
    new.customer_code := 'CUST-' || lpad(nextval('public.customer_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_customer_code on public.customers;
create trigger trg_customer_code before insert on public.customers
  for each row execute function public.set_customer_code();

drop trigger if exists trg_customer_touch on public.customers;
create trigger trg_customer_touch before update on public.customers
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Delivery executives (roster)
-- ---------------------------------------------------------------------------
create table if not exists public.delivery_persons (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5. Coupons / discounts
-- ---------------------------------------------------------------------------
create table if not exists public.coupons (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  kind        text not null default 'percent' check (kind in ('percent', 'flat')),
  value       numeric not null default 0,
  min_amount  numeric not null default 0,
  active      boolean not null default true,
  expires_at  date,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 6. Orders  (core operational table)
-- ---------------------------------------------------------------------------
create sequence if not exists public.order_seq start 1;

create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  order_code        text unique,
  customer_id       uuid references public.customers(id) on delete set null,
  flavour_id        uuid references public.flavours(id) on delete restrict,
  quantity          int not null default 1 check (quantity > 0),
  bundle_label      text,
  amount            numeric not null default 0,          -- auto-computed
  discount          numeric not null default 0,
  coupon_code       text,
  status            text not null default 'pending'
                    check (status in ('pending','preparing','packed','out_for_delivery','delivered','cancelled')),
  payment_status    text not null default 'pending'
                    check (payment_status in ('paid','pending')),
  payment_method    text check (payment_method in ('cash','upi','other')),
  delivery_person_id uuid references public.delivery_persons(id) on delete set null,
  expected_delivery timestamptz,
  actual_delivery   timestamptz,
  notes             text,
  created_by        uuid references public.profiles(id) on delete set null,
  created_at        timestamptz not null default now(),  -- "ordered at"
  updated_at        timestamptz not null default now()
);

create index if not exists idx_orders_customer on public.orders(customer_id);
create index if not exists idx_orders_flavour on public.orders(flavour_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_created on public.orders(created_at);

-- Pricing engine: cyclic 3-bundle pricing.
--   qty 1 -> b1, 2 -> b2, 3 -> b3, then repeats (4 -> b3+b1, 5 -> b3+b2, ...)
create or replace function public.calc_order_amount(qty int)
returns numeric language plpgsql stable as $$
declare
  cfg public.pricing_config%rowtype;
  cycles int;
  rem int;
  total numeric;
begin
  select * into cfg from public.pricing_config where id = 1;
  if not found or qty is null or qty <= 0 then
    return 0;
  end if;
  cycles := qty / 3;        -- integer division
  rem := qty % 3;
  total := cycles * cfg.bundle3_price;
  if rem = 1 then
    total := total + cfg.bundle1_price;
  elsif rem = 2 then
    total := total + cfg.bundle2_price;
  end if;
  return total;
end;
$$;

-- Human-readable bundle label, e.g. "1×₹600 + ₹220"
create or replace function public.calc_bundle_label(qty int)
returns text language plpgsql stable as $$
declare
  cfg public.pricing_config%rowtype;
  cycles int; rem int; parts text[] := '{}';
begin
  select * into cfg from public.pricing_config where id = 1;
  if not found or qty is null or qty <= 0 then return ''; end if;
  cycles := qty / 3; rem := qty % 3;
  if cycles > 0 then parts := array_append(parts, cycles || '×₹' || trim(to_char(cfg.bundle3_price,'FM999999'))); end if;
  if rem = 1 then parts := array_append(parts, '₹' || trim(to_char(cfg.bundle1_price,'FM999999'))); end if;
  if rem = 2 then parts := array_append(parts, '₹' || trim(to_char(cfg.bundle2_price,'FM999999'))); end if;
  return array_to_string(parts, ' + ');
end;
$$;

-- On insert/update: assign code, compute amount + bundle label, stamp delivery.
create or replace function public.before_order_write()
returns trigger language plpgsql as $$
declare gross numeric;
begin
  if new.order_code is null then
    new.order_code := 'ORD-' || lpad(nextval('public.order_seq')::text, 4, '0');
  end if;

  gross := public.calc_order_amount(new.quantity);
  new.bundle_label := public.calc_bundle_label(new.quantity);
  new.amount := greatest(gross - coalesce(new.discount, 0), 0);

  -- Auto-stamp delivery time the moment status flips to delivered.
  if new.status = 'delivered' and new.actual_delivery is null then
    new.actual_delivery := now();
  end if;
  if new.status <> 'delivered' then
    new.actual_delivery := null;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_order_write on public.orders;
create trigger trg_order_write before insert or update on public.orders
  for each row execute function public.before_order_write();

-- ---------------------------------------------------------------------------
-- 7. Inventory (manual entry; "sold" + "remaining" are derived)
-- ---------------------------------------------------------------------------
create table if not exists public.inventory (
  id                  uuid primary key default gen_random_uuid(),
  flavour_id          uuid not null unique references public.flavours(id) on delete cascade,
  opening_stock       int not null default 0,
  manufactured        int not null default 0,
  damaged             int not null default 0,
  low_stock_threshold int not null default 30,
  updated_at          timestamptz not null default now()
);

drop trigger if exists trg_inventory_touch on public.inventory;
create trigger trg_inventory_touch before update on public.inventory
  for each row execute function public.touch_updated_at();

-- Auto-create an inventory row whenever a new flavour is added.
create or replace function public.ensure_inventory_row()
returns trigger language plpgsql as $$
begin
  insert into public.inventory (flavour_id) values (new.id)
  on conflict (flavour_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_flavour_inventory on public.flavours;
create trigger trg_flavour_inventory after insert on public.flavours
  for each row execute function public.ensure_inventory_row();

-- Manufacturing batches with expiry tracking.
create table if not exists public.batches (
  id          uuid primary key default gen_random_uuid(),
  flavour_id  uuid not null references public.flavours(id) on delete cascade,
  batch_code  text,
  quantity    int not null default 0,
  mfg_date    date,
  expiry_date date,
  notes       text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 8. Daily targets
-- ---------------------------------------------------------------------------
create table if not exists public.daily_targets (
  id              uuid primary key default gen_random_uuid(),
  target_date     date not null unique default current_date,
  revenue_target  numeric not null default 0,
  orders_target   int not null default 0,
  delivery_target int not null default 0,
  created_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 9. Derived VIEWS  (single source of truth = orders/customers/inventory)
--    security_invoker = true  ->  RLS of the caller applies.
-- ---------------------------------------------------------------------------

-- Per-customer rollups for the CRM screen + leaderboard.
create or replace view public.customer_stats
with (security_invoker = true) as
select
  c.id as customer_id,
  count(o.id) filter (where o.status <> 'cancelled') as total_orders,
  coalesce(sum(o.amount) filter (where o.status <> 'cancelled'), 0) as lifetime_value,
  coalesce(round(avg(o.amount) filter (where o.status <> 'cancelled'), 2), 0) as avg_spend,
  max(o.created_at) as last_order,
  (
    select f.name from public.orders o2
    join public.flavours f on f.id = o2.flavour_id
    where o2.customer_id = c.id and o2.status <> 'cancelled'
    group by f.name
    order by count(*) desc, sum(o2.quantity) desc
    limit 1
  ) as favourite_flavour,
  coalesce(bool_or(o.payment_status = 'pending' and o.status <> 'cancelled'), false) as has_pending_payment,
  (select count(*) from public.customers r where r.referred_by = c.id) as referrals
from public.customers c
left join public.orders o on o.customer_id = c.id
group by c.id;

-- Live inventory position.
create or replace view public.inventory_status
with (security_invoker = true) as
select
  i.id,
  i.flavour_id,
  f.name as flavour,
  f.slug,
  i.opening_stock,
  i.manufactured,
  i.damaged,
  i.low_stock_threshold,
  coalesce(sold.qty, 0) as sold,
  (i.opening_stock + i.manufactured - i.damaged - coalesce(sold.qty, 0)) as remaining
from public.inventory i
join public.flavours f on f.id = i.flavour_id
left join (
  select flavour_id, sum(quantity) as qty
  from public.orders
  where status <> 'cancelled'
  group by flavour_id
) sold on sold.flavour_id = i.flavour_id;

-- ---------------------------------------------------------------------------
-- 10. Row Level Security
--     Single-tenant internal tool: any signed-in user has full access.
--     (Role-scoped policies can be layered on later — see README.)
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','flavours','pricing_config','customers','delivery_persons',
    'coupons','orders','inventory','batches','daily_targets'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('drop policy if exists "authenticated_all" on public.%I;', t);
    execute format($p$
      create policy "authenticated_all" on public.%I
      for all to authenticated using (true) with check (true);
    $p$, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 11. Realtime: broadcast row changes to subscribed clients
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'flavours','pricing_config','customers','delivery_persons',
    'coupons','orders','inventory','batches','daily_targets'
  ] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I;', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 12. Seed: brand flavours + default pricing (NO customer/order data)
-- ---------------------------------------------------------------------------
insert into public.pricing_config (id, bundle1_price, bundle2_price, bundle3_price)
values (1, 220, 400, 600)
on conflict (id) do nothing;

insert into public.flavours (name, slug, sort_order) values
  ('Peri Peri',     'peri-peri',     1),
  ('Cheese Chilli', 'cheese-chilli', 2),
  ('Cream & Onion', 'cream-onion',   3),
  ('Chilli Garlic', 'chilli-garlic', 4),
  ('Chat Chaska',   'chat-chaska',   5),
  ('Manchurian',    'manchurian',    6),
  ('Hot Chilli',    'hot-chilli',    7),
  ('Ragi',          'ragi',          8)
on conflict (name) do nothing;

-- Done.
