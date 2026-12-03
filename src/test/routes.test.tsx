import { screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { renderRoute } from './render'

afterEach(() => localStorage.clear())

/**
 * Teste de navegação (docs/05-testes.md, bloco T-NV): cada endereço abre a página
 * certa, com título principal (h1) e título da aba coerentes.
 */
const PAGINAS: [rota: string, h1: RegExp, aba: RegExp][] = [
  ['/produtos', /todos os produtos/i, /^Todos os produtos \|/],
  ['/categoria/cintos-e-kits', /cintos e kits de contenção/i, /^Cintos e kits de contenção \|/],
  ['/produto/tabua-de-transferencia', /tábua de transferência/i, /^Tábua de transferência \|/],
  ['/quem-somos', /revitalizar vidas/i, /^Quem somos \|/],
  ['/ajuda', /como podemos ajudar/i, /^Ajuda/],
  ['/ajuda/como-medir', /como medir/i, /^Como medir \|/],
  ['/ajuda/glossario', /glossário/i, /^Glossário \|/],
  ['/ajuda/trocas-e-devolucoes', /trocas e devoluções/i, /^Trocas e devoluções \|/],
  ['/ajuda/politica-de-venda', /política de venda/i, /^Política de venda \|/],
  ['/ajuda/como-comprar', /como comprar/i, /^Como comprar \|/],
  ['/contato', /fale com a reapta/i, /^Contato \|/],
  ['/conta', /criar uma conta/i, /^Criar conta \|/],
  ['/pedidos', /meus pedidos/i, /^Meus pedidos \|/],
  ['/suporte', /atendimento/i, /^Atendimento \|/],
  ['/acessibilidade', /acessibilidade/i, /^Acessibilidade \|/],
  ['/carrinho', /seu carrinho está vazio/i, /^Meu carrinho \|/],
  ['/pagina-que-nao-existe', /não encontramos esta página/i, /^Página não encontrada \|/],
  ['/produto/produto-inexistente', /produto não encontrado/i, /^Produto não encontrado \|/],
  // T-NV-17: antes a aba dizia "Todos os produtos" numa categoria que não existe
  ['/categoria/nao-existe', /essa categoria não existe mais/i, /^Categoria não encontrada \|/],
]

describe('navegação: cada rota abre a página certa', () => {
  it.each(PAGINAS)('%s', async (rota, h1, aba) => {
    renderRoute(rota)
    expect(await screen.findByRole('heading', { level: 1, name: h1 }, { timeout: 4000 })).toBeInTheDocument()
    expect(document.title).toMatch(aba)
  })
})
