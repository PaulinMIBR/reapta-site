import { describe, expect, it } from 'vitest'
import { search } from '../lib/search'
import { productsIn } from './catalog'
import { needs } from './needs'

describe('necessidades do topo da home', () => {
  it.each(needs)('"$frase" cabe em duas linhas e a busca do assistente acha a categoria certa', (need) => {
    expect(need.frase.length).toBeLessThanOrEqual(32)
    expect(need.frase).toContain(need.destaque)
    const top = search(need.busca)
      .slice(0, 3)
      .map((r) => r.product)
    const certos = top.filter((p) => productsIn(need.categoria).includes(p)).length
    expect(certos).toBeGreaterThanOrEqual(2)
  })
})
