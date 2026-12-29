-- EcoPulse production-oriented Supabase schema
-- Run this file once in Supabase SQL Editor. All user-owned rows are protected by RLS.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.pickup_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ticket_code text not null unique,
  object_name text,
  category text not null,
  address text not null,
  instructions text not null default '',
  status text not null default 'Pending' check (status in ('Pending','Accepted','Scheduled','Collected')),
  estimated_time text not null default 'Awaiting municipal confirmation',
  image_url text,
  reminder_enabled boolean not null default false,
  latitude double precision,
  longitude double precision,
  created_at timestamptz not null default now(),
  constraint pickup_latitude_valid check (latitude is null or latitude between -90 and 90),
  constraint pickup_longitude_valid check (longitude is null or longitude between -180 and 180)
);

create table if not exists public.treasures (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  description text not null check (char_length(description) between 5 and 1000),
  category text not null,
  image_path text not null,
  locality text not null check (char_length(locality) between 2 and 120),
  status text not null default 'available' check (status in ('available','claimed','completed','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.treasure_claims (
  id uuid primary key default gen_random_uuid(),
  treasure_id uuid not null references public.treasures(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  claimant_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','ready_for_collection','completed','cancelled')),
  collection_location text,
  collection_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (treasure_id)
);

create index if not exists pickup_requests_user_created_idx on public.pickup_requests(user_id, created_at desc);
create index if not exists treasures_status_created_idx on public.treasures(status, created_at desc);
create index if not exists treasures_owner_idx on public.treasures(owner_id);
create index if not exists treasure_claims_owner_idx on public.treasure_claims(owner_id, created_at desc);
create index if not exists treasure_claims_claimant_idx on public.treasure_claims(claimant_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.pickup_requests enable row level security;
alter table public.treasures enable row level security;
alter table public.treasure_claims enable row level security;

drop policy if exists "Profiles visible to signed-in users" on public.profiles;
create policy "Profiles visible to signed-in users" on public.profiles for select to authenticated using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Users read own pickup requests" on public.pickup_requests;
create policy "Users read own pickup requests" on public.pickup_requests for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users create own pickup requests" on public.pickup_requests;
create policy "Users create own pickup requests" on public.pickup_requests for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Users update own pickup requests" on public.pickup_requests;
create policy "Users update own pickup requests" on public.pickup_requests for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "Signed-in users can view active treasures" on public.treasures;
create policy "Signed-in users can view active treasures" on public.treasures for select to authenticated using (status <> 'removed' or owner_id = auth.uid());
drop policy if exists "Owners create treasures" on public.treasures;
create policy "Owners create treasures" on public.treasures for insert to authenticated with check (owner_id = auth.uid());
drop policy if exists "Owners update own treasures" on public.treasures;
create policy "Owners update own treasures" on public.treasures for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
drop policy if exists "Owners delete own treasures" on public.treasures;
create policy "Owners delete own treasures" on public.treasures for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "Claim parties can view claim" on public.treasure_claims;
create policy "Claim parties can view claim" on public.treasure_claims for select to authenticated using (owner_id = auth.uid() or claimant_id = auth.uid());
drop policy if exists "Claimant creates own claim" on public.treasure_claims;
create policy "Claimant creates own claim" on public.treasure_claims for insert to authenticated with check (claimant_id = auth.uid() and claimant_id <> owner_id);
drop policy if exists "Owner or claimant updates claim" on public.treasure_claims;
drop policy if exists "Listing owner updates collection details" on public.treasure_claims;
create policy "Listing owner updates collection details" on public.treasure_claims for update to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Atomic claim operation: prevents two users claiming the same item at once.
create or replace function public.claim_treasure(p_treasure_id uuid)
returns public.treasure_claims
language plpgsql
security definer
set search_path = public
as $$
declare
  v_treasure public.treasures;
  v_claim public.treasure_claims;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  select * into v_treasure from public.treasures where id = p_treasure_id for update;
  if not found then raise exception 'Treasure not found'; end if;
  if v_treasure.owner_id = auth.uid() then raise exception 'You cannot claim your own listing'; end if;
  if v_treasure.status <> 'available' then raise exception 'This item is no longer available'; end if;
  insert into public.treasure_claims(treasure_id, owner_id, claimant_id)
    values (v_treasure.id, v_treasure.owner_id, auth.uid()) returning * into v_claim;
  update public.treasures set status = 'claimed', updated_at = now() where id = v_treasure.id;
  return v_claim;
end;
$$;
revoke all on function public.claim_treasure(uuid) from public;
grant execute on function public.claim_treasure(uuid) to authenticated;

-- Keep profile rows in sync with Supabase Auth.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Create the public image bucket. The object path must begin with the authenticated user's UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('treasure-images', 'treasure-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
       ('pickup-images', 'pickup-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload own treasure images" on storage.objects;
create policy "Users upload own treasure images" on storage.objects for insert to authenticated
with check (bucket_id = 'treasure-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Public can read treasure images" on storage.objects;
create policy "Public can read treasure images" on storage.objects for select to public using (bucket_id = 'treasure-images');
drop policy if exists "Users delete own treasure images" on storage.objects;
create policy "Users delete own treasure images" on storage.objects for delete to authenticated
using (bucket_id = 'treasure-images' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users upload own pickup images" on storage.objects;
create policy "Users upload own pickup images" on storage.objects for insert to authenticated
with check (bucket_id = 'pickup-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Public can read pickup images" on storage.objects;
create policy "Public can read pickup images" on storage.objects for select to public using (bucket_id = 'pickup-images');
drop policy if exists "Users delete own pickup images" on storage.objects;
create policy "Users delete own pickup images" on storage.objects for delete to authenticated
using (bucket_id = 'pickup-images' and (storage.foldername(name))[1] = auth.uid()::text);

grant select, insert, update, delete on public.treasures to authenticated;
grant select, insert, update on public.pickup_requests to authenticated;
grant select, insert, update on public.treasure_claims to authenticated;
grant select, update on public.profiles to authenticated;

-- Prevent either participant from rewriting the identity of an existing claim.
create or replace function public.guard_treasure_claim_identity()
returns trigger language plpgsql as $$
begin
  if new.treasure_id <> old.treasure_id
     or new.owner_id <> old.owner_id
     or new.claimant_id <> old.claimant_id then
    raise exception 'Claim participants and item cannot be changed';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_treasure_claim_identity_trigger on public.treasure_claims;
create trigger guard_treasure_claim_identity_trigger
before update on public.treasure_claims
for each row execute procedure public.guard_treasure_claim_identity();
