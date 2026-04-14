import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ListingCard } from '../components/ListingCard'
import { fetchLatestListings } from '../lib/listings'
import type { ListingWithCover } from '../types/listing'

export function HomePage() {
  const [listings, setListings] = useState<ListingWithCover[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const latest = await fetchLatestListings(6)
        if (active) {
          setListings(latest)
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
  }, [])

  return (
    <main className="flex-1 py-10">
      <section className="overflow-hidden rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-100 via-white to-orange-100 p-8">
        <h1 className="text-4xl font-black leading-tight sm:text-5xl">
          Следващият ти дом,
          <br />
          на един скрол разстояние
        </h1>
        <p className="mt-4 max-w-2xl text-slate-700">
          Разгледай проверени имотни обяви, сравни цени и се свържи със собственици бързо и лесно.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            to="/listings"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Разгледай обявите
          </Link>
          <Link
            to="/dashboard/publish"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold"
          >
            Публикувай имот
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">Последни обяви</h2>
          <Link to="/listings" className="text-sm font-medium underline">
            Виж всички
          </Link>
        </div>

        {loading ? <p className="mt-6 text-slate-600">Зареждане на обяви...</p> : null}

        {!loading ? (
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((listing) => (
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
              />
            ))}
          </div>
        ) : null}
      </section>
    </main>
  )
}
