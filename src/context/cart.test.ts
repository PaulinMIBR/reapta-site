import { describe, expect, it } from 'vitest'
import { products } from '../data/catalog'
import { cartReducer, MAX_QTD, resolveLines, subtotalOf } from './cart'

const p = products[0]
const v = p.variants[0]

describe('carrinho', () => {
  it('soma quantidade do mesmo item em vez de duplicar', () => {
    let s = cartReducer([], { type: 'add', productId: p.id, variantId: v.id, quantidade: 1 })
    s = cartReducer(s, { type: 'add', productId: p.id, variantId: v.id, quantidade: 2 })
    expect(s).toEqual([{ productId: p.id, variantId: v.id, quantidade: 3 }])
  })

  it('limita a quantidade máxima', () => {
    const s = cartReducer([], { type: 'add', productId: p.id, variantId: v.id, quantidade: 999 })
    expect(s[0].quantidade).toBe(MAX_QTD)
  })

  it('remove o item quando a quantidade vai a zero', () => {
    const s = cartReducer([{ productId: p.id, variantId: v.id, quantidade: 2 }], {
      type: 'set',
      productId: p.id,
      variantId: v.id,
      quantidade: 0,
    })
    expect(s).toEqual([])
  })

  it('calcula subtotal com o preço do catálogo e ignora produto que saiu do catálogo', () => {
    const lines = resolveLines([
      { productId: p.id, variantId: v.id, quantidade: 2 },
      { productId: 'nao-existe', variantId: 'x', quantidade: 1 },
    ])
    expect(lines).toHaveLength(1)
    expect(subtotalOf(lines)).toBeCloseTo(v.preco * 2)
  })
})
