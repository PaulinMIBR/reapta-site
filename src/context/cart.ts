import { products } from '../data/catalog'
import type { CartItem, Product, Variant } from '../types'

/** Reducer puro do carrinho (testado em cart.test.ts). */
export type CartAction =
  | { type: 'add'; productId: string; variantId: string; quantidade: number }
  | { type: 'set'; productId: string; variantId: string; quantidade: number }
  | { type: 'remove'; productId: string; variantId: string }
  | { type: 'clear' }

export const MAX_QTD = 20

const same = (a: CartItem, productId: string, variantId: string) => a.productId === productId && a.variantId === variantId

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'add': {
      const existing = state.find((i) => same(i, action.productId, action.variantId))
      if (existing) {
        return state.map((i) =>
          i === existing ? { ...i, quantidade: Math.min(MAX_QTD, i.quantidade + action.quantidade) } : i,
        )
      }
      return [...state, { productId: action.productId, variantId: action.variantId, quantidade: Math.min(MAX_QTD, action.quantidade) }]
    }
    case 'set':
      if (action.quantidade <= 0) return state.filter((i) => !same(i, action.productId, action.variantId))
      return state.map((i) =>
        same(i, action.productId, action.variantId) ? { ...i, quantidade: Math.min(MAX_QTD, action.quantidade) } : i,
      )
    case 'remove':
      return state.filter((i) => !same(i, action.productId, action.variantId))
    case 'clear':
      return []
  }
}

export interface CartLine {
  item: CartItem
  product: Product
  variant: Variant
  total: number
}

/** Junta itens do carrinho com o catálogo; descarta itens que saíram do catálogo. */
export function resolveLines(items: CartItem[]): CartLine[] {
  return items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId)
    const variant = product?.variants.find((v) => v.id === item.variantId)
    if (!product || !variant) return []
    return [{ item, product, variant, total: variant.preco * item.quantidade }]
  })
}

export const subtotalOf = (lines: CartLine[]) => Math.round(lines.reduce((s, l) => s + l.total, 0) * 100) / 100
export const countOf = (items: CartItem[]) => items.reduce((s, i) => s + i.quantidade, 0)
