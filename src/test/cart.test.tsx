import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { AVENTAL, carrinhoSalvo, item, TABUA } from './fixtures'
import { renderRoute } from './render'

afterEach(() => localStorage.clear())

const salvo = () => JSON.parse(localStorage.getItem('reapta:carrinho') ?? '[]')
const resumo = () => within(screen.getByRole('complementary', { name: /resumo/i }))

/** Integração: tela do carrinho + estado global + armazenamento do navegador. */
describe('carrinho (integração)', () => {
  it('adicionar: o produto escolhido aparece no carrinho com o preço do catálogo', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/produto/tabua-de-transferencia')
    await user.click(await screen.findByRole('button', { name: /adicionar ao carrinho/i }))
    expect(await screen.findByText('Produto adicionado ao carrinho!')).toBeInTheDocument()
    await waitFor(() => expect(salvo()).toEqual([item(TABUA)]))

    await router.navigate('/carrinho')
    expect(await screen.findByRole('heading', { level: 1, name: 'Meu carrinho' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: TABUA.name })).toBeInTheDocument()
    expect(resumo().getAllByText('R$ 198,00').length).toBeGreaterThan(0)
  })

  it('atualizar quantidade: + e − mudam a quantidade e o subtotal', async () => {
    const user = userEvent.setup()
    carrinhoSalvo(item(TABUA))
    renderRoute('/carrinho')
    await user.click(await screen.findByRole('button', { name: /aumentar quantidade/i }))
    await user.click(screen.getByRole('button', { name: /aumentar quantidade/i }))
    expect(salvo()[0].quantidade).toBe(3)
    expect(resumo().getAllByText('R$ 594,00').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: /diminuir quantidade/i }))
    expect(salvo()[0].quantidade).toBe(2)
    expect(resumo().getAllByText('R$ 396,00').length).toBeGreaterThan(0)
  })

  it('remover: o item sai, o carrinho fica vazio e dá para desfazer', async () => {
    const user = userEvent.setup()
    carrinhoSalvo(item(AVENTAL))
    renderRoute('/carrinho')
    await user.click(await screen.findByRole('button', { name: /remover/i }))
    expect(await screen.findByRole('heading', { level: 1, name: /carrinho está vazio/i })).toBeInTheDocument()
    expect(salvo()).toEqual([])

    await user.click(screen.getByRole('button', { name: /desfazer/i }))
    expect(await screen.findByRole('link', { name: AVENTAL.name })).toBeInTheDocument()
    expect(salvo()).toEqual([item(AVENTAL)])
  })
})
