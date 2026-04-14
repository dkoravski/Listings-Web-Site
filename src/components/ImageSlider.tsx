import { useMemo, useState } from 'react'

type ImageSliderProps = {
  images: string[]
  title: string
}

export function ImageSlider({ images, title }: ImageSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const safeImages = useMemo(() => images.filter(Boolean), [images])

  if (safeImages.length === 0) {
    return <div className="h-72 rounded-2xl bg-slate-100" />
  }

  const activeImage = safeImages[activeIndex] ?? safeImages[0]

  return (
    <section className="space-y-3">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
        <img
          src={activeImage}
          alt={title}
          className="h-72 w-full object-cover sm:h-96"
        />

        {safeImages.length > 1 ? (
          <div className="absolute inset-x-0 bottom-3 flex items-center justify-center gap-2">
            {safeImages.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`h-2.5 w-2.5 rounded-full transition ${
                  index === activeIndex ? 'bg-white' : 'bg-white/50'
                }`}
                aria-label={`Покажи снимка ${index + 1}`}
              />
            ))}
          </div>
        ) : null}
      </div>

      {safeImages.length > 1 ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {safeImages.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`overflow-hidden rounded-lg border ${
                index === activeIndex ? 'border-slate-900' : 'border-slate-200'
              }`}
            >
              <img src={image} alt={`${title} ${index + 1}`} className="h-16 w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}
