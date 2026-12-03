import { screen } from '@testing-library/react'
import axe from 'axe-core'
import { afterEach, describe, expect, it } from 'vitest'
import { renderRoute } from './render'

const ROUTES = [
  '/',
  '/produtos',
  '/produtos?q=geladeira',
  '/categoria/luvas-inclusivas',
  '/produto/tabua-de-transferencia',
  '/carrinho',
  '/checkout',
  '/comparar',
  '/quem-somos',
  '/contato',
  '/ajuda',
  '/ajuda/como-medir',
  '/ajuda/glossario',
  '/conta',
  '/pedidos',
  '/suporte',
  '/acessibilidade',
  '/pagina-que-nao-existe',
]

afterEach(() => localStorage.clear())

/**
 * Roda o axe-core (WCAG A/AA) em todas as páginas. Contraste de cor fica de fora
 * porque o jsdom não calcula estilos; ele foi conferido no navegador (docs/04).
 */
describe('acessibilidade de todas as páginas (axe-core)', () => {
  it.each(ROUTES)('%s não tem violações', async (path) => {
    renderRoute(path)
    expect(await screen.findByRole('heading', { level: 1 }, { timeout: 4000 })).toBeInTheDocument()
    const result = await axe.run(document.body, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
      rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
    })
    const problemas = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
    expect(problemas).toEqual([])
  })
})
