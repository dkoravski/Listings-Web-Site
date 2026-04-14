-- Keep photos publicly viewable, but only when linked in listing_photos.
drop policy if exists "listing_photos_public_read" on storage.objects;

create policy "listing_photos_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'listing-photos'
    and exists (
      select 1
      from public.listing_photos lp
      where lp.photo_path = name
    )
  );
