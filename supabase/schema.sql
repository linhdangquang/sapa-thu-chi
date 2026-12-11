-- Sổ chuyến · schema Supabase
-- Run this once in the Supabase SQL Editor of a fresh project.

create extension if not exists pgcrypto;

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  destination text not null default 'Sapa',
  start_date date,
  end_date date,
  currency text not null default 'VND',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  name text not null,
  position int not null default 0,
  is_fund boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  title text not null,
  amount bigint not null check (amount > 0),
  payer_id uuid not null references public.members(id),
  category text not null default 'khac'
    check (category in ('an', 'di', 'o', 've', 'khac')),
  spent_on date not null default current_date,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.expense_shares (
  expense_id uuid not null references public.expenses(id) on delete cascade,
  member_id uuid not null references public.members(id),
  primary key (expense_id, member_id)
);

create table if not exists public.settlements (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  from_member uuid not null references public.members(id),
  to_member uuid not null references public.members(id),
  amount bigint not null check (amount > 0),
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists members_trip_idx on public.members (trip_id, position);
create index if not exists expenses_trip_idx on public.expenses (trip_id, spent_on, created_at);
create index if not exists expense_shares_expense_idx on public.expense_shares (expense_id);
create index if not exists settlements_trip_idx on public.settlements (trip_id, created_at);

-- Quỹ chung: một thành viên ảo (is_fund) cho mỗi chuyến. Chạy các lệnh dưới
-- nếu project Supabase đã tạo từ bản trước (create table if not exists
-- không tự thêm cột mới).
alter table public.members add column if not exists is_fund boolean not null default false;
create unique index if not exists members_one_fund_idx
  on public.members (trip_id) where is_fund;

-- Link = access. The anon key is public, so anyone holding a trip link can
-- read and edit that trip. Fine for a friends' trip; do not reuse this schema
-- for sensitive ledgers without adding auth and tighter policies.
alter table public.trips enable row level security;
alter table public.members enable row level security;
alter table public.expenses enable row level security;
alter table public.expense_shares enable row level security;
alter table public.settlements enable row level security;

create policy "trip read" on public.trips for select to anon, authenticated using (true);
create policy "trip insert" on public.trips for insert to anon, authenticated with check (true);
create policy "trip update" on public.trips for update to anon, authenticated using (true);
create policy "trip delete" on public.trips for delete to anon, authenticated using (true);

create policy "member read" on public.members for select to anon, authenticated using (true);
create policy "member insert" on public.members for insert to anon, authenticated with check (true);
create policy "member update" on public.members for update to anon, authenticated using (true);
create policy "member delete" on public.members for delete to anon, authenticated using (true);

create policy "expense read" on public.expenses for select to anon, authenticated using (true);
create policy "expense insert" on public.expenses for insert to anon, authenticated with check (true);
create policy "expense update" on public.expenses for update to anon, authenticated using (true);
create policy "expense delete" on public.expenses for delete to anon, authenticated using (true);

create policy "share read" on public.expense_shares for select to anon, authenticated using (true);
create policy "share insert" on public.expense_shares for insert to anon, authenticated with check (true);
create policy "share update" on public.expense_shares for update to anon, authenticated using (true);
create policy "share delete" on public.expense_shares for delete to anon, authenticated using (true);

create policy "settlement read" on public.settlements for select to anon, authenticated using (true);
create policy "settlement insert" on public.settlements for insert to anon, authenticated with check (true);
create policy "settlement update" on public.settlements for update to anon, authenticated using (true);
create policy "settlement delete" on public.settlements for delete to anon, authenticated using (true);

grant select, insert, update, delete on all tables in schema public to anon, authenticated;

-- Live updates across phones. If this errors because the tables are already
-- in the publication, ignore it.
alter publication supabase_realtime add table
  public.trips,
  public.members,
  public.expenses,
  public.settlements;