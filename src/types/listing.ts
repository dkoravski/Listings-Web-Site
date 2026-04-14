export type Listing = {
  id: string
  owner_id: string
  title: string
  description: string
  price: number
  location: string
  created_at: string
}

export type ListingPhoto = {
  id: string
  listing_id: string
  photo_path: string
  created_at: string
}

export type UserProfile = {
  id: string
  name: string
  email: string
  phone_number: string | null
}

export type ListingWithPhotos = Listing & {
  photos: ListingPhoto[]
}

export type ListingWithCover = Listing & {
  coverUrl: string | null
}
