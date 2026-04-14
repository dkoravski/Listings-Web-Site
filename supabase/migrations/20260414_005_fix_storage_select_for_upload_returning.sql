-- Allow owners to read their own folder objects so storage upload INSERT ... RETURNING can succeed.
drop policy if exists "listing_photos_public_read" on storage.objects;

create policy "listing_photos_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'listing-photos'
    and (
      exists (
        select 1
        from public.listing_photos lp
        where lp.photo_path = name
      )
      or coalesce((storage.foldername(name))[1], '') = auth.uid()::text
    )
  );
