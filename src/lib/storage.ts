import { getSupabaseClient } from './supabase'

export const LISTING_PHOTOS_BUCKET = 'listing-photos'

export function getPublicPhotoUrl(path: string) {
  const supabase = getSupabaseClient()
  return supabase.storage.from(LISTING_PHOTOS_BUCKET).getPublicUrl(path).data.publicUrl
}

export async function uploadListingPhotos(
  ownerId: string,
  listingId: string,
  files: File[],
) {
  if (files.length === 0) {
    return [] as string[]
  }

  const supabase = getSupabaseClient()
  const uploadedPaths: string[] = []

  for (const file of files) {
    const safeName = file.name.replace(/\s+/g, '-').toLowerCase()
    const uniquePath = `${ownerId}/${listingId}/${Date.now()}-${crypto.randomUUID()}-${safeName}`

    const uploadResult = await supabase.storage
      .from(LISTING_PHOTOS_BUCKET)
      .upload(uniquePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (uploadResult.error) {
      throw uploadResult.error
    }

    uploadedPaths.push(uniquePath)
  }

  return uploadedPaths
}

export async function removeListingPhotos(paths: string[]) {
  if (paths.length === 0) {
    return
  }

  const supabase = getSupabaseClient()
  const result = await supabase.storage.from(LISTING_PHOTOS_BUCKET).remove(paths)

  if (result.error) {
    throw result.error
  }
}
