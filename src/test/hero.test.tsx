import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { StoreProvider } from '../context/StoreContext'
import { productsIn } from '../data/catalog'
import { needs } from '../data/needs'

describe('leque de produtos do topo', () => {
  it('toda situação tem ao menos 1 produto com foto (o leque nunca fica vazio)', () => {
    for (const n of needs) expect(productsIn(n.categoria).filter((p) => p.imagens.length).length).toBeGreaterThan(0)
  })

  it('situação com só 2 produtos mostra 2 cartas centralizadas, sem vaga sobrando', async () => {
    const { default: Home } = await import('../pages/Home')
    // começa direto nas bolsas (a única categoria com 2 produtos)
    const original = needs.findIndex((n) => n.id === 'bolsas')
    needs.unshift(needs.splice(original, 1)[0])
    const { container } = render(
      <StoreProvider>
        <MemoryRouter>
          <Home />
        </MemoryRouter>
      </StoreProvider>,
    )
    const cards = container.querySelectorAll('section[aria-labelledby="hero-titulo"] ul li')
    expect(cards).toHaveLength(2)
    expect(cards[0].className).toContain('left-[4%]')
    expect(cards[1].className).toContain('right-[4%]')
    needs.splice(original, 0, needs.shift()!)
  })
})
