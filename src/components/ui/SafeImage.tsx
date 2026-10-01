import { ImageOff } from 'lucide-react'
import { useState, type ImgHTMLAttributes } from 'react'
import { asset } from '../../lib/format'

/**
 * Imagem que não deixa buraco na página (edge case 5):
 * se a foto não carregar, mostra um quadro com o texto alternativo visível.
 */
export function SafeImage({ src, alt, className = '', ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src?: string; alt: string }) {
  const [failed, setFailed] = useState(!src)

  if (failed) {
    return (
      <div
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        className={`flex flex-col items-center justify-center gap-2 bg-surface p-4 text-center text-sm text-muted ${className}`}
      >
        <ImageOff aria-hidden className="size-6" />
        <span aria-hidden>{alt ? `Foto indisponível: ${alt}` : 'Foto indisponível'}</span>
      </div>
    )
  }

  return (
    <img
      loading="lazy"
      decoding="async"
      {...rest}
      src={src!.startsWith('http') ? src : asset(src!)}
      alt={alt}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
