import { useEffect, useMemo, useState } from 'react'
import { ListingCard } from '../components/ListingCard'
import { Pagination } from '../components/Pagination'
import { PAGE_SIZE, fetchListings } from '../lib/listings'
import type { ListingWithCover } from '../types/listing'

export function BrowseListingsPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [items, setItems] = useState<ListingWithCover[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const debouncedSearch = useMemo(() => search.trim(), [search])

  useEffect(() => {
    let active = true

    async function load() {
      setLoading(true)

      try {
        const result = await fetchListings({
          page,
          pageSize: PAGE_SIZE,
          search: debouncedSearch,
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
  }, [page, debouncedSearch])

  return (
    <main className="flex-1 py-10">
      <h1 className="text-3xl font-bold">Разгледай обяви</h1>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          placeholder="Търси по заглавие или локация"
          className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2"
        />
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
          />
        ))}
      </section>

      {loading ? <p className="mt-6 text-slate-600">Зареждане на обяви...</p> : null}

      {!loading && items.length === 0 ? (
        <p className="mt-6 text-slate-600">Няма намерени обяви.</p>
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
