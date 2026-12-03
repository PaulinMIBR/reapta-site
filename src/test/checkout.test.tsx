import { screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createServices } from '../context/ServicesContext'
import { carrinhoSalvo, item, TABUA } from './fixtures'
import { renderRoute } from './render'

afterEach(() => localStorage.clear())

const resumo = () => within(screen.getByRole('complementary', { name: /seu pedido/i }))

async function preencher(user: UserEvent) {
  await user.type(await screen.findByLabelText('Nome completo'), 'Maria Teste')
  await user.type(screen.getByLabelText('E-mail'), 'maria@exemplo.com')
  await user.type(screen.getByLabelText('Telefone (WhatsApp)'), '61999990000')
  await user.type(screen.getByLabelText('CEP'), '70040010')
  await user.type(screen.getByLabelText('Número'), '10')
}

/**
 * Integração: tela de checkout + serviço de pedidos + banco simulado em memória.
 * Confere na tela E no banco, como num sistema em produção.
 */
describe('checkout (integração com banco simulado)', () => {
  it('adicionar desconto: recusa cupom inválido e aplica cupom válido no total', async () => {
    const user = userEvent.setup()
    carrinhoSalvo(item(TABUA, 2))
    renderRoute('/checkout')

    await user.type(await screen.findByLabelText(/cupom de desconto/i), 'PROMO99')
    await user.click(screen.getByRole('button', { name: 'Aplicar' }))
    expect(screen.getByText(/O cupom "PROMO99" não existe/)).toBeInTheDocument()

    await user.clear(screen.getByLabelText(/cupom de desconto/i))
    await user.type(screen.getByLabelText(/cupom de desconto/i), 'bemvindo10{Enter}')
    expect(await screen.findByText(/aplicado/)).toBeInTheDocument()
    expect(resumo().getByText('Desconto')).toBeInTheDocument()
    expect(resumo().getByText('− R$ 39,60')).toBeInTheDocument()
    expect(resumo().getByText('R$ 356,40')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /remover cupom/i }))
    expect(resumo().queryByText('Desconto')).not.toBeInTheDocument()
  })

  it('finalizar venda: grava o pedido no banco, esvazia o carrinho e mostra o número', async () => {
    const user = userEvent.setup()
    carrinhoSalvo(item(TABUA, 2))
    const services = createServices()
    renderRoute('/checkout', { services })

    await preencher(user)
    await user.type(screen.getByLabelText(/cupom de desconto/i), 'BEMVINDO10{Enter}')
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Pedido RPT-1001 recebido!' })).toBeInTheDocument()
    const salvo = await services.db.orders.get('RPT-1001')
    expect(salvo).toMatchObject({
      status: 'confirmado',
      cupom: 'BEMVINDO10',
      total: 356.4,
      cliente: { nome: 'Maria Teste', email: 'maria@exemplo.com' },
      entrega: { cep: '70040-010', numero: '10' },
    })
    expect(JSON.parse(localStorage.getItem('reapta:carrinho')!)).toEqual([])
  })

  it('cancelar venda: o pedido feito aparece em "Meus pedidos" e é cancelado com motivo', async () => {
    const user = userEvent.setup()
    carrinhoSalvo(item(TABUA))
    const services = createServices()
    const { router } = renderRoute('/checkout', { services })
    await preencher(user)
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }))
    await user.click(await screen.findByRole('link', { name: 'Ver meus pedidos' }))
    expect(router.state.location.pathname).toBe('/pedidos')

    const pedido = await screen.findByRole('article', { name: 'Pedido RPT-1001' })
    expect(within(pedido).getByText('Confirmado')).toBeInTheDocument()
    await user.click(within(pedido).getByRole('button', { name: 'Cancelar pedido' }))
    await user.selectOptions(within(pedido).getByLabelText('Motivo do cancelamento'), 'Desisti da compra')
    await user.click(within(pedido).getByRole('button', { name: 'Confirmar cancelamento' }))

    expect(await within(pedido).findByText('Cancelado')).toBeInTheDocument()
    expect(within(pedido).queryByRole('button', { name: 'Cancelar pedido' })).not.toBeInTheDocument()
    expect(await services.db.orders.get('RPT-1001')).toMatchObject({ status: 'cancelado', motivoCancelamento: 'Desisti da compra' })
  })

  it('banco fora do ar (mock): mostra o erro e mantém os itens no carrinho', async () => {
    const user = userEvent.setup()
    carrinhoSalvo(item(TABUA))
    const services = createServices()
    vi.spyOn(services.db.orders, 'insert').mockRejectedValue(new Error('Não foi possível salvar. Tente novamente em instantes.'))
    renderRoute('/checkout', { services })

    await preencher(user)
    await user.click(screen.getByRole('button', { name: 'Confirmar pedido' }))

    const erro = await screen.findByRole('alert')
    expect(erro).toHaveTextContent(/Não foi possível finalizar o pedido/)
    expect(erro).toHaveTextContent(/Seus itens continuam no carrinho/)
    expect(JSON.parse(localStorage.getItem('reapta:carrinho')!)).toEqual([item(TABUA)])
    expect(screen.getByRole('button', { name: 'Confirmar pedido' })).toBeEnabled()
  })
})
