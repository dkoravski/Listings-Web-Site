-- Allow initial uploads from clients that may be treated as anon by Storage API in seed scripts.
-- Update/delete remain owner-scoped by existing policies.

drop policy if exists "listing_photos_owner_insert" on storage.objects;

create policy "listing_photos_owner_insert"
  on storage.objects
  for insert
  to anon, authenticated
  with check (bucket_id = 'listing-photos');
