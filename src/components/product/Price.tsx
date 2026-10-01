import { discountPercent } from '../../data/catalog'
import { formatPrice, priceForScreenReader } from '../../lib/format'
import type { Variant } from '../../types'

/** Preço com desconto escrito por extenso (não depende só do risco/cor). */
export function Price({ variant, from = false, size = 'md' }: { variant: Variant; from?: boolean; size?: 'md' | 'lg' }) {
  const off = variant.precoOriginal ? discountPercent(variant) : 0
  const big = size === 'lg'
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <p className={`font-semibold tracking-tight ${big ? 'text-[2rem] leading-none' : 'text-xl'}`}>
        <span className="sr-only">
          {from ? 'A partir de ' : 'Preço: '}
          {priceForScreenReader(variant.preco)}
        </span>
        <span aria-hidden>
          {from && <span className="text-base font-normal text-muted">a partir de </span>}
          {formatPrice(variant.preco)}
        </span>
      </p>
      {variant.precoOriginal && off > 0 && (
        <p className="text-sm text-muted">
          <span className="sr-only">Antes {priceForScreenReader(variant.precoOriginal)}. </span>
          <s aria-hidden>{formatPrice(variant.precoOriginal)}</s>
        </p>
      )}
    </div>
  )
}

export function DiscountBadge({ variant }: { variant: Variant }) {
  const off = variant.precoOriginal ? discountPercent(variant) : 0
  if (off <= 0) return null
  return <span className="rounded-full bg-ink px-2.5 py-1 text-sm font-semibold text-white">{off}% OFF</span>
}
