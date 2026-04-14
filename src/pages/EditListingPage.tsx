import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { ListingForm } from '../components/ListingForm'
import { useAuth } from '../contexts/AuthContext'
import {
  createListingPhotoRecords,
  fetchListingById,
  removeListingPhotoRecords,
  updateListing,
} from '../lib/listings'
import { getPublicPhotoUrl, removeListingPhotos, uploadListingPhotos } from '../lib/storage'
import type { ListingPhoto, ListingWithPhotos } from '../types/listing'

export function EditListingPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [listing, setListing] = useState<ListingWithPhotos | null>(null)
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [markedForDelete, setMarkedForDelete] = useState<Set<string>>(new Set())

  const initialValues = useMemo(
    () =>
      listing
        ? {
            title: listing.title,
            description: listing.description,
            price: String(listing.price),
            location: listing.location,
          }
        : undefined,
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
        }
      } catch (caughtError) {
        if (active) {
          setError(caughtError instanceof Error ? caughtError.message : 'Неуспешно зареждане на обявата.')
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

  function togglePhoto(photoId: string) {
    setMarkedForDelete((current) => {
      const next = new Set(current)
      if (next.has(photoId)) {
        next.delete(photoId)
      } else {
        next.add(photoId)
      }
      return next
    })
  }

  async function handleEdit(payload: {
    title: string
    description: string
    price: number
    location: string
    files: File[]
  }) {
    if (!listing || !user || !id) {
      return
    }

    try {
      setBusy(true)
      setError(null)

      await updateListing(id, {
        title: payload.title,
        description: payload.description,
        price: payload.price,
        location: payload.location,
      })

      const toDelete = listing.photos.filter((photo) => markedForDelete.has(photo.id))

      if (toDelete.length > 0) {
        await removeListingPhotos(toDelete.map((photo) => photo.photo_path))
        await removeListingPhotoRecords(toDelete.map((photo) => photo.id))
      }

      if (payload.files.length > 0) {
        const newPaths = await uploadListingPhotos(user.id, id, payload.files)
        await createListingPhotoRecords(id, newPaths)
      }

      navigate('/dashboard')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Неуспешно обновяване на обявата.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <main className="flex-1 py-10">Зареждане на обявата...</main>
  }

  if (!listing) {
    return <main className="flex-1 py-10">Обявата не е намерена.</main>
  }

  return (
    <main className="flex-1 py-10">
      <h1 className="text-3xl font-bold">Редактирай обява</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        <div>
          {initialValues ? (
            <ListingForm
              initialValues={initialValues}
              submitLabel="Запази промените"
              onSubmit={handleEdit}
              busy={busy}
            />
          ) : null}
          {error ? <p className="mt-4 text-sm text-rose-700">{error}</p> : null}
        </div>

        <aside className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-semibold">Текущи снимки</h2>
          {listing.photos.length === 0 ? <p className="text-sm text-slate-600">Все още няма снимки.</p> : null}

          <div className="grid grid-cols-2 gap-2">
            {listing.photos.map((photo: ListingPhoto) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => togglePhoto(photo.id)}
                className={`relative overflow-hidden rounded-lg border ${
                  markedForDelete.has(photo.id) ? 'border-rose-500' : 'border-slate-200'
                }`}
              >
                <img
                  src={getPublicPhotoUrl(photo.photo_path)}
                  alt="Listing"
                  className="h-24 w-full object-cover"
                />
                {markedForDelete.has(photo.id) ? (
                  <span className="absolute inset-0 grid place-items-center bg-rose-500/70 text-xs font-semibold text-white">
                    Премахни
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </aside>
      </div>
    </main>
  )
}
