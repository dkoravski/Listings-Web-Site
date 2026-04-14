-- Allow public read for seller contact information in listing details.
drop policy if exists "profiles_select_own" on public.user_profiles;

create policy "profiles_select_public"
  on public.user_profiles
  for select
  to anon, authenticated
  using (true);

-- Keep listing photo uploads owner-scoped.
drop policy if exists "listing_photos_owner_insert" on storage.objects;

create policy "listing_photos_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'listing-photos'
    and coalesce((storage.foldername(name))[1], '') = auth.uid()::text
  );
