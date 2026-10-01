import { useState } from 'react'
import type { ProductImage } from '../../types'
import { SafeImage } from '../ui/SafeImage'

/** Galeria com miniaturas em botões (funciona com teclado e leitor de tela). */
export function Gallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [index, setIndex] = useState(0)
  const current = images[index]

  return (
    <div>
      <div className="overflow-hidden rounded-[32px] bg-canvas">
        <SafeImage
          key={current?.src}
          src={current?.src}
          alt={current?.alt ?? `Sem foto de ${name}`}
          width={640}
          height={640}
          loading="eager"
          className="aspect-square w-full animate-[rise_400ms_var(--ease-out-expo)_both] object-contain p-6 mix-blend-multiply sm:p-10"
        />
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
                <SafeImage src={img.src} small={img.srcPequena} sizes="96px" alt="" width={120} height={120} className="aspect-square w-full object-contain p-1 mix-blend-multiply" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
