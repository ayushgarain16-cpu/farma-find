create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'pharmacy', 'admin')),
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.pharmacies (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles (id) on delete set null,
  name text not null,
  city text not null,
  address text,
  phone text,
  lat double precision,
  lng double precision,
  hours text,
  mcaz_license_no text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  generic_name text not null,
  brand_names text not null,
  strength text not null,
  dosage_form text not null,
  safety_guidance text
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies (id) on delete cascade,
  medicine_id uuid not null references public.medicines (id) on delete cascade,
  price_usd numeric(10, 2) not null check (price_usd >= 0),
  status text not null check (status in ('In Stock', 'Low Stock', 'Out of Stock')),
  updated_at timestamptz not null default now(),
  unique (pharmacy_id, medicine_id)
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  ref_code text not null,
  pharmacy_id uuid references public.pharmacies (id) on delete set null,
  medicine_id uuid references public.medicines (id) on delete set null,
  patient_name text not null,
  patient_phone text not null,
  patient_address text not null,
  quantity integer not null default 1 check (quantity >= 1),
  has_prescription_ack boolean not null default false,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Declined', 'Expired')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.pharmacies enable row level security;
alter table public.medicines enable row level security;
alter table public.inventory enable row level security;
alter table public.reservations enable row level security;

create policy "Users manage own profile"
  on public.profiles for all
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Public reads verified pharmacies"
  on public.pharmacies for select
  using (is_verified = true or owner_id = auth.uid());

create policy "Owners insert own pharmacy"
  on public.pharmacies for insert
  with check (owner_id = auth.uid());

create policy "Owners update own pharmacy"
  on public.pharmacies for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Public reads medicines"
  on public.medicines for select
  using (true);

create policy "Public reads verified inventory"
  on public.inventory for select
  using (
    exists (
      select 1 from public.pharmacies p
      where p.id = inventory.pharmacy_id
        and (p.is_verified = true or p.owner_id = auth.uid())
    )
  );

create policy "Owners manage own inventory"
  on public.inventory for all
  using (
    exists (
      select 1 from public.pharmacies p
      where p.id = inventory.pharmacy_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.pharmacies p
      where p.id = inventory.pharmacy_id and p.owner_id = auth.uid()
    )
  );

create policy "Anyone submits pickup enquiry"
  on public.reservations for insert
  with check (has_prescription_ack = true);

create policy "Pharmacy owners view own enquiries"
  on public.reservations for select
  using (
    exists (
      select 1 from public.pharmacies p
      where p.id = reservations.pharmacy_id and p.owner_id = auth.uid()
    )
  );
