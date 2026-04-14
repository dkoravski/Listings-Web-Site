-- Ensure authenticated users can upload listing images reliably,
-- while keeping update/delete restricted to owner folder or owned listing photo records.

drop policy if exists "listing_photos_owner_insert" on storage.objects;
drop policy if exists "listing_photos_owner_update" on storage.objects;
drop policy if exists "listing_photos_owner_delete" on storage.objects;

create policy "listing_photos_owner_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'listing-photos'
    and auth.role() = 'authenticated'
  );

create policy "listing_photos_owner_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (
      coalesce((storage.foldername(name))[1], '') = auth.uid()::text
      or exists (
        select 1
        from public.listing_photos lp
        join public.listings l on l.id = lp.listing_id
        where lp.photo_path = name
          and l.owner_id = auth.uid()
      )
    )
  )
  with check (
    bucket_id = 'listing-photos'
    and (
      coalesce((storage.foldername(name))[1], '') = auth.uid()::text
      or exists (
        select 1
        from public.listing_photos lp
        join public.listings l on l.id = lp.listing_id
        where lp.photo_path = name
          and l.owner_id = auth.uid()
      )
    )
  );

create policy "listing_photos_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'listing-photos'
    and (
      coalesce((storage.foldername(name))[1], '') = auth.uid()::text
      or exists (
        select 1
        from public.listing_photos lp
        join public.listings l on l.id = lp.listing_id
        where lp.photo_path = name
          and l.owner_id = auth.uid()
      )
    )
  );
