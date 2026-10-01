import { optionLabel } from '../data/catalog'
import type { Product } from '../types'

/** Agrupa as opções por posição: [Tamanho], [Modelo] ... */
export function optionGroups(p: Product) {
  const n = Math.max(0, ...p.variants.map((v) => v.opcoes.length))
  const order = ['P', 'M', 'G', 'GG']
  return Array.from({ length: n }, (_, i) => {
    const values = [...new Set(p.variants.map((v) => v.opcoes[i]).filter(Boolean))]
    values.sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99))
    return { label: optionLabel(values), values }
  })
}

export const findVariant = (p: Product, chosen: string[]) =>
  p.variants.find((v) => v.opcoes.every((o, i) => o === chosen[i]))
