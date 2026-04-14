import { getSupabaseClient } from './supabase'
import { getPublicPhotoUrl } from './storage'
import type {
  Listing,
  ListingPhoto,
  ListingWithCover,
  ListingWithPhotos,
  UserProfile,
} from '../types/listing'

export const PAGE_SIZE = 6

type ListOptions = {
  page?: number
  pageSize?: number
  search?: string
  ownerId?: string
}

export type ListingListResult = {
  items: ListingWithCover[]
  total: number
}

function toCoverMap(photos: ListingPhoto[]) {
  const map = new Map<string, string>()

  for (const photo of photos) {
    if (!map.has(photo.listing_id)) {
      map.set(photo.listing_id, getPublicPhotoUrl(photo.photo_path))
    }
  }

  return map
}

async function fetchPhotosByListingIds(listingIds: string[]) {
  if (listingIds.length === 0) {
    return [] as ListingPhoto[]
  }

  const supabase = getSupabaseClient() as any
  const photosResult = await supabase
    .from('listing_photos')
    .select('id, listing_id, photo_path, created_at')
    .in('listing_id', listingIds)
    .order('created_at', { ascending: true })

  if (photosResult.error) {
    throw photosResult.error
  }

  return photosResult.data as ListingPhoto[]
}

export async function fetchListings(options: ListOptions = {}): Promise<ListingListResult> {
  const supabase = getSupabaseClient() as any
  const page = options.page ?? 1
  const pageSize = options.pageSize ?? PAGE_SIZE
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('listings')
    .select('id, owner_id, title, description, price, location, created_at', {
      count: 'exact',
    })
    .order('created_at', { ascending: false })

  if (options.ownerId) {
    query = query.eq('owner_id', options.ownerId)
  }

  if (options.search?.trim()) {
    const escaped = options.search.trim().replace(/,/g, ' ')
    query = query.or(
      `title.ilike.%${escaped}%,description.ilike.%${escaped}%,location.ilike.%${escaped}%`,
    )
  }

  const listingsResult = await query.range(from, to)

  if (listingsResult.error) {
    throw listingsResult.error
  }

  const listings = listingsResult.data as Listing[]
  const photos = await fetchPhotosByListingIds(listings.map((item) => item.id))
  const coverMap = toCoverMap(photos)

  return {
    items: listings.map((listing) => ({
      ...listing,
      coverUrl: coverMap.get(listing.id) ?? null,
    })),
    total: listingsResult.count ?? 0,
  }
}

export async function fetchLatestListings(limit = 6) {
  const supabase = getSupabaseClient() as any
  const listingsResult = await supabase
    .from('listings')
    .select('id, owner_id, title, description, price, location, created_at')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (listingsResult.error) {
    throw listingsResult.error
  }

  const listings = listingsResult.data as Listing[]
  const photos = await fetchPhotosByListingIds(listings.map((item) => item.id))
  const coverMap = toCoverMap(photos)

  return listings.map((listing) => ({
    ...listing,
    coverUrl: coverMap.get(listing.id) ?? null,
  })) as ListingWithCover[]
}

export async function fetchListingById(id: string) {
  const supabase = getSupabaseClient() as any

  const listingResult = await supabase
    .from('listings')
    .select('id, owner_id, title, description, price, location, created_at')
    .eq('id', id)
    .single()

  if (listingResult.error) {
    throw listingResult.error
  }

  const listing = listingResult.data as Listing

  const photosResult = await supabase
    .from('listing_photos')
    .select('id, listing_id, photo_path, created_at')
    .eq('listing_id', id)
    .order('created_at', { ascending: true })

  if (photosResult.error) {
    throw photosResult.error
  }

  const profileResult = await supabase
    .from('user_profiles')
    .select('id, name, email, phone_number')
    .eq('id', listing.owner_id)
    .maybeSingle()

  if (profileResult.error) {
    throw profileResult.error
  }

  return {
    listing: {
      ...listing,
      photos: photosResult.data as ListingPhoto[],
    } as ListingWithPhotos,
    seller: profileResult.data as UserProfile | null,
  }
}

export async function createListing(input: {
  ownerId: string
  title: string
  description: string
  price: number
  location: string
}) {
  const supabase = getSupabaseClient() as any

  const result = await supabase
    .from('listings')
    .insert({
      owner_id: input.ownerId,
      title: input.title,
      description: input.description,
      price: input.price,
      location: input.location,
    })
    .select('id, owner_id, title, description, price, location, created_at')
    .single()

  if (result.error) {
    throw result.error
  }

  return result.data as Listing
}

export async function updateListing(
  id: string,
  input: {
    title: string
    description: string
    price: number
    location: string
  },
) {
  const supabase = getSupabaseClient() as any
  const result = await supabase
    .from('listings')
    .update({
      title: input.title,
      description: input.description,
      price: input.price,
      location: input.location,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (result.error) {
    throw result.error
  }
}

export async function createListingPhotoRecords(
  listingId: string,
  photoPaths: string[],
) {
  if (photoPaths.length === 0) {
    return
  }

  const supabase = getSupabaseClient() as any
  const result = await supabase.from('listing_photos').insert(
    photoPaths.map((photoPath) => ({
      listing_id: listingId,
      photo_path: photoPath,
    })),
  )

  if (result.error) {
    throw result.error
  }
}

export async function removeListingPhotoRecords(photoIds: string[]) {
  if (photoIds.length === 0) {
    return
  }

  const supabase = getSupabaseClient() as any
  const result = await supabase.from('listing_photos').delete().in('id', photoIds)

  if (result.error) {
    throw result.error
  }
}

export async function deleteListing(id: string) {
  const supabase = getSupabaseClient() as any
  const result = await supabase.from('listings').delete().eq('id', id)

  if (result.error) {
    throw result.error
  }
}
