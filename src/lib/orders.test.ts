import { describe, expect, it, vi } from 'vitest'
import { AVENTAL, CLIENTE, ENTREGA, item, linhas, TABUA } from '../test/fixtures'
import { createDb, memoryDriver } from './db'
import { createOrderService, OrderError } from './orders'

const agora = () => new Date('2026-12-03T10:00:00.000Z')
const novoServico = () => {
  const db = createDb({ driver: memoryDriver() })
  return { db, orders: createOrderService(db, agora) }
}
const venda = (extra = {}) => ({ lines: linhas(item(TABUA, 2)), cliente: CLIENTE, entrega: ENTREGA, pagamento: 'pix' as const, ...extra })

describe('finalizar venda (unidade, banco em memória)', () => {
  it('grava o pedido com número, itens, preços congelados e total', async () => {
    const { orders, db } = novoServico()
    const pedido = await orders.finalize(venda())

    expect(pedido).toMatchObject({ id: 'RPT-1001', status: 'confirmado', subtotal: 396, desconto: 0, frete: 0, total: 396 })
    expect(pedido.itens[0]).toMatchObject({ nome: TABUA.name, quantidade: 2, precoUnitario: 198, total: 396 })
    expect(await db.orders.get('RPT-1001')).toEqual(pedido)
  })

  it('numera os pedidos em sequência', async () => {
    const { orders } = novoServico()
    await orders.finalize(venda())
    expect((await orders.finalize(venda())).id).toBe('RPT-1002')
  })

  it('aplica o cupom de desconto', async () => {
    const { orders } = novoServico()
    const pedido = await orders.finalize(venda({ cupom: 'bemvindo10' }))
    expect(pedido).toMatchObject({ cupom: 'BEMVINDO10', desconto: 39.6, total: 356.4 })
  })

  it('cobra frete abaixo de R$ 100 e zera com o cupom de frete', async () => {
    const { orders } = novoServico()
    expect(await orders.finalize(venda({ lines: linhas(item(AVENTAL)) }))).toMatchObject({ frete: 19.9, total: 91.15 })
    expect(await orders.finalize(venda({ lines: linhas(item(AVENTAL)), cupom: 'FRETEGRATIS' }))).toMatchObject({ frete: 0, total: 71.25 })
  })

  it('boleto fica aguardando pagamento', async () => {
    const { orders } = novoServico()
    expect((await orders.finalize(venda({ pagamento: 'boleto' }))).status).toBe('aguardando-pagamento')
  })

  it('não finaliza carrinho vazio nem cupom inválido (e não grava nada)', async () => {
    const { orders, db } = novoServico()
    await expect(orders.finalize(venda({ lines: [] }))).rejects.toThrow('O carrinho está vazio.')
    await expect(orders.finalize(venda({ cupom: 'PROMO99' }))).rejects.toThrow(OrderError)
    expect(await db.orders.list()).toHaveLength(0)
  })

  it('repassa a falha do banco (mock que falha)', async () => {
    const { orders, db } = novoServico()
    vi.spyOn(db.orders, 'insert').mockRejectedValueOnce(new Error('Não foi possível salvar. Tente novamente em instantes.'))
    await expect(orders.finalize(venda())).rejects.toThrow('Não foi possível salvar')
  })
})

describe('cancelar venda (unidade, banco em memória)', () => {
  it('cancela, guarda o motivo e a data', async () => {
    const { orders, db } = novoServico()
    await orders.finalize(venda())
    const cancelado = await orders.cancel('RPT-1001', 'Comprei o tamanho errado')
    expect(cancelado).toMatchObject({
      status: 'cancelado',
      motivoCancelamento: 'Comprei o tamanho errado',
      canceladoEm: agora().toISOString(),
    })
    expect((await db.orders.get('RPT-1001'))?.status).toBe('cancelado')
  })

  it('não cancela duas vezes, nem pedido enviado, nem pedido que não existe', async () => {
    const { orders, db } = novoServico()
    await orders.finalize(venda())
    await orders.cancel('RPT-1001', 'Desisti da compra')
    await expect(orders.cancel('RPT-1001', 'x')).rejects.toThrow(/já está cancelado/)

    await orders.finalize(venda())
    await db.orders.update('RPT-1002', { status: 'enviado' })
    await expect(orders.cancel('RPT-1002', 'x')).rejects.toThrow(/já foi enviado/)

    await expect(orders.cancel('RPT-9999', 'x')).rejects.toThrow(/Não encontramos/)
  })

  it('lista do pedido mais novo para o mais antigo', async () => {
    const { orders } = novoServico()
    await orders.finalize(venda())
    await orders.finalize(venda())
    expect((await orders.list()).map((o) => o.id)).toEqual(['RPT-1002', 'RPT-1001'])
  })
})
