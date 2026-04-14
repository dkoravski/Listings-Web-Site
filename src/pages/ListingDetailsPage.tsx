import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ImageSlider } from '../components/ImageSlider'
import { fetchListingById } from '../lib/listings'
import { getPublicPhotoUrl } from '../lib/storage'
import type { ListingWithPhotos, UserProfile } from '../types/listing'

export function ListingDetailsPage() {
  const { id } = useParams()
  const [listing, setListing] = useState<ListingWithPhotos | null>(null)
  const [seller, setSeller] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const photos = useMemo(
    () => listing?.photos.map((photo) => getPublicPhotoUrl(photo.photo_path)) ?? [],
    [listing],
  )

  useEffect(() => {
    if (!id) {
      return
    }

    const listingId = id

    let active = true

    async function load() {
      setLoading(true)

      try {
        const result = await fetchListingById(listingId)
        if (active) {
          setListing(result.listing)
          setSeller(result.seller)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return <main className="flex-1 py-10">Зареждане на обявата...</main>
  }

  if (!listing) {
    return <main className="flex-1 py-10">Обявата не е намерена.</main>
  }

  return (
    <main className="flex-1 py-10">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-5">
          <h1 className="text-3xl font-black">{listing.title}</h1>
          <ImageSlider images={photos} title={listing.title} />
        </div>

        <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-3xl font-black text-slate-900">{Number(listing.price).toLocaleString('bg-BG')} лв.</p>
          <p className="text-slate-700">{listing.location}</p>
          <p className="text-sm text-slate-500">
            Публикувана на {new Date(listing.created_at).toLocaleDateString('bg-BG')}
          </p>

          <hr className="border-slate-200" />

          <h2 className="text-lg font-bold">Описание</h2>
          <p className="whitespace-pre-wrap text-slate-700">{listing.description}</p>

          <hr className="border-slate-200" />

          <h2 className="text-lg font-bold">Контакти на продавача</h2>
          <div className="space-y-1 text-slate-700">
            <p>Име: {seller?.name ?? 'Няма данни'}</p>
            <p>Имейл: {seller?.email ?? 'Няма данни'}</p>
            <p>Телефон: {seller?.phone_number ?? 'Няма данни'}</p>
          </div>
        </aside>
      </div>
    </main>
  )
}
