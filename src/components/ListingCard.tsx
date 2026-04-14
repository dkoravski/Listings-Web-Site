import { Link } from 'react-router-dom'

export type ListingCardModel = {
  id: string
  title: string
  price: number
  imageUrl?: string
  location: string
  createdAt: string
}

type ListingCardProps = {
  listing: ListingCardModel
  actions?: React.ReactNode
}

export function ListingCard({ listing, actions }: ListingCardProps) {
  const createdAt = new Date(listing.createdAt).toLocaleDateString('bg-BG')

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      {listing.imageUrl ? (
        <img
          src={listing.imageUrl}
          alt={listing.title}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="h-48 w-full bg-gradient-to-br from-slate-100 via-stone-100 to-zinc-200" />
      )}

      <div className="space-y-3 p-4">
        <h3 className="truncate text-lg font-semibold text-slate-900">{listing.title}</h3>
        <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
          <p className="truncate">{listing.location}</p>
          <p>{createdAt}</p>
        </div>
        <p className="text-xl font-bold text-slate-900">{Number(listing.price).toLocaleString('bg-BG')} лв.</p>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/listing/${listing.id}`}
            className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition group-hover:bg-slate-700"
          >
            Виж детайли
          </Link>
          {actions}
        </div>
      </div>
    </article>
  )
}
