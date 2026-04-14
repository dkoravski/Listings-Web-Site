import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { fetchListingById, removeListingPhotoRecords, deleteListing } from '../lib/listings'
import { removeListingPhotos } from '../lib/storage'

export function DeleteListingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      return
    }

    const listingId = id

    let active = true

    async function load() {
      try {
        const result = await fetchListingById(listingId)
        if (active) {
          setTitle(result.listing.title)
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

  async function handleDelete(event: React.FormEvent) {
    event.preventDefault()

    if (!id) {
      return
    }

    try {
      setBusy(true)
      setError(null)

      const result = await fetchListingById(id)
      const paths = result.listing.photos.map((photo) => photo.photo_path)
      const ids = result.listing.photos.map((photo) => photo.id)

      await removeListingPhotos(paths)
      await removeListingPhotoRecords(ids)
      await deleteListing(id)

      navigate('/dashboard')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Изтриването е неуспешно.')
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return <main className="flex-1 py-10">Зареждане на обявата...</main>
  }

  return (
    <main className="flex-1 py-10">
      <h1 className="text-3xl font-bold">Изтрий обява</h1>
      <p className="mt-2 text-slate-600">Това действие е необратимо.</p>

      <form onSubmit={handleDelete} className="mt-6 max-w-xl rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
        <p className="text-slate-700">
          Сигурен ли си, че искаш да изтриеш <strong>{title || id}</strong>?
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/dashboard"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold"
          >
            Отказ
          </Link>

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? 'Изтриване...' : 'Потвърди изтриване'}
        </button>
        </div>
      </form>

      {error ? <p className="mt-4 text-sm text-rose-700">{error}</p> : null}
    </main>
  )
}
