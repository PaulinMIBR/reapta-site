import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { renderRoute } from './render'

afterEach(() => localStorage.clear())

describe('fluxo de compra (só teclado e leitor de tela)', () => {
  it('sem tamanho escolhido: mostra erro e leva o foco até as opções', async () => {
    const user = userEvent.setup()
    renderRoute('/produto/cinto-pelvico-contensor-adulto-cinto-de-seguranca-para-cadeira-de-rodas-impermeavel')
    await user.click(await screen.findByRole('button', { name: /adicionar ao carrinho/i }))
    expect(await screen.findByRole('alert')).toHaveTextContent(/escolha tamanho/i)
    expect(document.activeElement).toHaveAttribute('type', 'radio')
  })

  it('escolhe o tamanho, adiciona e o carrinho mostra o item', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/produto/cinto-pelvico-contensor-adulto-cinto-de-seguranca-para-cadeira-de-rodas-impermeavel')
    await user.click(await screen.findByRole('radio', { name: 'M' }))
    await user.click(screen.getByRole('button', { name: /adicionar ao carrinho/i }))
    expect(await screen.findByText('Produto adicionado ao carrinho!')).toBeInTheDocument()
    await router.navigate('/carrinho')
    const lista = await screen.findByRole('heading', { level: 1, name: 'Meu carrinho' })
    expect(lista).toBeInTheDocument()
    expect(screen.getByText(/Cinto pélvico contensor adulto/)).toBeInTheDocument()
  })

  it('checkout vazio de dados: aponta quantos campos corrigir e foca o primeiro', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute('/produto/tabua-de-transferencia')
    await user.click(await screen.findByRole('button', { name: /comprar agora/i }))
    await screen.findByRole('heading', { level: 1, name: 'Finalizar compra' })
    expect(router.state.location.pathname).toBe('/checkout')
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    const resumo = await screen.findByRole('alert')
    expect(within(resumo).getByText(/corrija 5 campos/i)).toBeInTheDocument()
    expect(document.activeElement).toHaveAttribute('name', 'nome')
  })
})
