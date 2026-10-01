import { Maximize2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { asset } from '../../lib/format'
import type { ProductImage } from '../../types'
import { SafeImage } from '../ui/SafeImage'

/**
 * Galeria com miniaturas em botões (teclado e leitor de tela) e foto ampliada em
 * tela cheia para quem tem baixa visão (pinça para dar zoom no celular).
 */
export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0)
  const zoom = useRef<HTMLDialogElement>(null)
  const current = images[index]

  return (
    <div>
      <div className="relative overflow-hidden rounded-[32px] bg-canvas">
        <SafeImage
          key={current?.src}
          src={current?.src}
          alt={current?.alt ?? `Sem foto de ${name}`}
          width={640}
          height={640}
          loading="eager"
          className="aspect-square w-full animate-[rise_400ms_var(--ease-out-expo)_both] object-contain p-6 mix-blend-multiply sm:p-10"
        />
        {current && (
          <button
            type="button"
            onClick={() => zoom.current?.showModal()}
            aria-haspopup="dialog"
            className="absolute right-3 bottom-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold shadow-[var(--shadow-card)] transition hover:bg-ink hover:text-white"
          >
            <Maximize2 aria-hidden className="size-4" /> Ampliar foto
          </button>
        )}
      </div>

      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2" aria-label="Escolher foto">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index ? 'true' : undefined}
                aria-label={`Ver foto ${i + 1} de ${images.length}`}
                className={`block w-full overflow-hidden rounded-2xl border-2 bg-canvas transition ${i === index ? 'border-ink' : 'border-transparent hover:border-line-strong'}`}
              >
                <SafeImage
                  src={img.src}
                  small={img.srcPequena}
                  sizes="96px"
                  alt=""
                  width={120}
                  height={120}
                  className="aspect-square w-full object-contain p-1 mix-blend-multiply"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      {current && (
        <dialog
          ref={zoom}
          aria-label={`Foto ampliada: ${current.alt}`}
          className="m-0 h-dvh max-h-none w-full max-w-none bg-white p-0 backdrop:bg-ink/80 open:animate-sheet"
          onClick={(e) => e.target === zoom.current && zoom.current?.close()}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-line p-3 pl-5">
              <p className="line-clamp-2 text-sm text-muted">{current.alt}</p>
              <button
                type="button"
                onClick={() => zoom.current?.close()}
                className="grid size-12 shrink-0 place-items-center rounded-full bg-canvas hover:bg-ink hover:text-white"
              >
                <X aria-hidden className="size-6" />
                <span className="sr-only">Fechar foto ampliada</span>
              </button>
            </div>
            {/* touch-action: o celular permite dar zoom com dois dedos dentro da foto */}
            <div className="flex-1 [touch-action:pinch-zoom_pan-x_pan-y] overflow-auto">
              <img
                src={asset(current.src)}
                alt={current.alt}
                className="mx-auto h-full max-h-[calc(100dvh-5rem)] w-auto max-w-full object-contain p-4"
              />
            </div>
          </div>
        </dialog>
      )}
    </div>
  )
}
