-- Create profile table linked to Supabase Auth users.
create table if not exists public.user_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  phone_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Create listings table.
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text not null,
  price numeric(12, 2) not null check (price >= 0),
  location text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One-to-many listing photos table.
create table if not exists public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  photo_path text not null,
  created_at timestamptz not null default now(),
  unique (listing_id, photo_path)
);

create index if not exists idx_listings_owner_id on public.listings (owner_id);
create index if not exists idx_listing_photos_listing_id on public.listing_photos (listing_id);

alter table public.user_profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;

-- user_profiles: each user can manage and view only their profile.
drop policy if exists "profiles_select_own" on public.user_profiles;
create policy "profiles_select_own"
  on public.user_profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.user_profiles;
create policy "profiles_insert_own"
  on public.user_profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.user_profiles;
create policy "profiles_update_own"
  on public.user_profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "profiles_delete_own" on public.user_profiles;
create policy "profiles_delete_own"
  on public.user_profiles
  for delete
  to authenticated
  using (auth.uid() = id);

-- listings: everyone can view, owners can manage.
drop policy if exists "listings_select_all" on public.listings;
create policy "listings_select_all"
  on public.listings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "listings_insert_own" on public.listings;
create policy "listings_insert_own"
  on public.listings
  for insert
  to authenticated
  with check (owner_id = auth.uid());

drop policy if exists "listings_update_own" on public.listings;
create policy "listings_update_own"
  on public.listings
  for update
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "listings_delete_own" on public.listings;
create policy "listings_delete_own"
  on public.listings
  for delete
  to authenticated
  using (owner_id = auth.uid());

-- listing_photos: everyone can view, only listing owners can manage.
drop policy if exists "listing_photos_select_all" on public.listing_photos;
create policy "listing_photos_select_all"
  on public.listing_photos
  for select
  to anon, authenticated
  using (true);

drop policy if exists "listing_photos_insert_owner" on public.listing_photos;
create policy "listing_photos_insert_owner"
  on public.listing_photos
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.listings l
      where l.id = listing_id
        and l.owner_id = auth.uid()
    )
  );

drop policy if exists "listing_photos_update_owner" on public.listing_photos;
create policy "listing_photos_update_owner"
  on public.listing_photos
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.listings l
      where l.id = listing_id
        and l.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.listings l
      where l.id = listing_id
        and l.owner_id = auth.uid()
    )
  );

drop policy if exists "listing_photos_delete_owner" on public.listing_photos;
create policy "listing_photos_delete_owner"
  on public.listing_photos
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.listings l
      where l.id = listing_id
        and l.owner_id = auth.uid()
    )
  );

-- Storage bucket for listing photos.
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

-- Storage object policies: everyone can view, owners manage objects in their own user folder.
-- Expected object path format: <user_id>/<listing_id>/<filename>
drop policy if exists "listing_photos_public_read" on storage.objects;
create policy "listing_photos_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'listing-photos');

drop policy if exists "listing_photos_owner_insert" on storage.objects;
create policy "listing_photos_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "listing_photos_owner_update" on storage.objects;
create policy "listing_photos_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "listing_photos_owner_delete" on storage.objects;
create policy "listing_photos_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
