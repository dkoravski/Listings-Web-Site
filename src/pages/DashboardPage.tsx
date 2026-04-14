import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ListingCard } from '../components/ListingCard'
import { Pagination } from '../components/Pagination'
import { useAuth } from '../contexts/AuthContext'
import { PAGE_SIZE, fetchListings } from '../lib/listings'
import type { ListingWithCover } from '../types/listing'

export function DashboardPage() {
  const { user } = useAuth()
  const [items, setItems] = useState<ListingWithCover[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ownerId = user?.id

    if (!ownerId) {
      return
    }

    let active = true

    async function load() {
      setLoading(true)

      try {
        const result = await fetchListings({
          page,
          pageSize: PAGE_SIZE,
          ownerId,
        })

        if (active) {
          setItems(result.items)
          setTotal(result.total)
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
  }, [page, user])

  return (
    <main className="flex-1 py-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Моите обяви</h1>

        <Link
          to="/dashboard/publish"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          Публикувай нова
        </Link>
      </div>

      {loading ? <p className="mt-6 text-slate-600">Зареждане на твоите обяви...</p> : null}

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={{
              id: listing.id,
              title: listing.title,
              price: Number(listing.price),
              imageUrl: listing.coverUrl ?? undefined,
              location: listing.location,
              createdAt: listing.created_at,
            }}
            actions={
              <div className="flex items-center gap-2">
                <Link
                  to={`/dashboard/edit/${listing.id}`}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
                >
                  Редакция
                </Link>
                <Link
                  to={`/dashboard/delete/${listing.id}`}
                  className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700"
                >
                  Изтрий
                </Link>
              </div>
            }
          />
        ))}
      </div>

      {!loading && items.length === 0 ? (
        <p className="mt-6 text-slate-600">Все още нямаш обяви. Публикувай първата си.</p>
      ) : null}

      <Pagination
        page={page}
        pageSize={PAGE_SIZE}
        total={total}
        onPageChange={setPage}
      />
    </main>
  )
}
