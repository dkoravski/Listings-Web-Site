import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ListingForm } from '../components/ListingForm'
import { useAuth } from '../contexts/AuthContext'
import { createListing, createListingPhotoRecords } from '../lib/listings'
import { uploadListingPhotos } from '../lib/storage'

export function CreateListingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleCreate(payload: {
    title: string
    description: string
    price: number
    location: string
    files: File[]
  }) {
    if (!user) {
      return
    }

    try {
      setBusy(true)
      setError(null)

      const listing = await createListing({
        ownerId: user.id,
        title: payload.title,
        description: payload.description,
        price: payload.price,
        location: payload.location,
      })

      const paths = await uploadListingPhotos(user.id, listing.id, payload.files)
      await createListingPhotoRecords(listing.id, paths)

      navigate('/dashboard')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Неуспешно създаване на обява.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="flex-1 py-10">
      <h1 className="text-3xl font-bold">Създай обява</h1>
      <p className="mt-2 text-slate-600">Публикувай нова обява с няколко снимки.</p>

      <div className="mt-6 max-w-3xl">
        <ListingForm submitLabel="Създай обява" onSubmit={handleCreate} busy={busy} />
      </div>

      {error ? <p className="mt-4 text-sm text-rose-700">{error}</p> : null}
    </main>
  )
}
