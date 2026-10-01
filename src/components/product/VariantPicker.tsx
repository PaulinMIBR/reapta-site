import { findVariant, optionGroups } from '../../lib/variants'
import type { Product, Variant } from '../../types'

/**
 * Seleção de tamanho/modelo com rádios nativos (setas do teclado funcionam).
 * Combinação esgotada aparece com texto "esgotado", não só esmaecida.
 */
export function VariantPicker({ product, chosen, onChange }: { product: Product; chosen: string[]; onChange: (next: string[]) => void }) {
  const groups = optionGroups(product)
  if (!groups.length || product.variants.length < 2) return null

  return (
    <div className="space-y-5">
      {groups.map((g, gi) => (
        <fieldset key={gi}>
          <legend className="mb-2 font-semibold">
            {g.label}: <span className="font-normal text-muted">{chosen[gi] ?? 'escolha uma opção'}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {g.values.map((value) => {
              const next = [...chosen]
              next[gi] = value
              const v: Variant | undefined = findVariant(product, next)
              const soldOut = !v || !v.disponivel
              return (
                <label key={value} className="relative">
                  <input
                    type="radio"
                    name={`opcao-${product.id}-${gi}`}
                    value={value}
                    checked={chosen[gi] === value}
                    onChange={() => onChange(next)}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-12 min-w-12 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border-2 border-line-strong bg-white px-4 font-semibold transition peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:border-ink">
                    {value}
                    {soldOut && <span className="ml-1 text-sm font-normal">(esgotado)</span>}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}
    </div>
  )
}
