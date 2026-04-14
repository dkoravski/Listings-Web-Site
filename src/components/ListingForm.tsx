import { useState } from 'react'

type ListingInput = {
  title: string
  description: string
  price: string
  location: string
}

type ListingFormProps = {
  initialValues?: ListingInput
  submitLabel: string
  onSubmit: (payload: {
    title: string
    description: string
    price: number
    location: string
    files: File[]
  }) => Promise<void>
  busy: boolean
}

const defaultValues: ListingInput = {
  title: '',
  description: '',
  price: '',
  location: '',
}

export function ListingForm({
  initialValues = defaultValues,
  submitLabel,
  onSubmit,
  busy,
}: ListingFormProps) {
  const [values, setValues] = useState<ListingInput>(initialValues)
  const [files, setFiles] = useState<File[]>([])

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()

    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      price: Number(values.price),
      location: values.location.trim(),
      files,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 sm:col-span-2">
          <span className="text-sm font-medium">Заглавие</span>
          <input
            required
            value={values.title}
            onChange={(event) => setValues((state) => ({ ...state, title: event.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1">
          <span className="text-sm font-medium">Цена</span>
          <input
            required
            min={0}
            type="number"
            value={values.price}
            onChange={(event) => setValues((state) => ({ ...state, price: event.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1">
          <span className="text-sm font-medium">Локация</span>
          <input
            required
            value={values.location}
            onChange={(event) => setValues((state) => ({ ...state, location: event.target.value }))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 sm:col-span-2">
          <span className="text-sm font-medium">Описание</span>
          <textarea
            required
            rows={5}
            value={values.description}
            onChange={(event) =>
              setValues((state) => ({ ...state, description: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        <label className="space-y-1 sm:col-span-2">
          <span className="text-sm font-medium">Снимки</span>
          <input
            multiple
            type="file"
            accept="image/*"
            onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
      </div>

      <button
        disabled={busy}
        className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
      >
        {busy ? 'Запазване...' : submitLabel}
      </button>
    </form>
  )
}
