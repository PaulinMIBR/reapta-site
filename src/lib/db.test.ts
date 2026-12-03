import { describe, expect, it, vi } from 'vitest'
import type { Order } from '../types'
import { createDb, DbError, memoryDriver, type StorageDriver } from './db'

const pedido = (id: string): Order => ({
  id,
  status: 'confirmado',
  criadoEm: '2026-12-03T10:00:00.000Z',
  itens: [],
  cliente: { nome: 'Maria Teste', email: 'maria@exemplo.com', telefone: '61999990000' },
  entrega: { cep: '70040-010', numero: '10' },
  pagamento: 'pix',
  cupom: null,
  subtotal: 100,
  desconto: 0,
  frete: 0,
  total: 100,
})

describe('banco de dados simulado (unidade)', () => {
  it('grava, lê, lista e atualiza registros', async () => {
    const db = createDb({ driver: memoryDriver() })
    await db.orders.insert(pedido('RPT-1001'))
    await db.orders.insert(pedido('RPT-1002'))

    expect(await db.orders.list()).toHaveLength(2)
    expect((await db.orders.get('RPT-1001'))?.total).toBe(100)

    const atualizado = await db.orders.update('RPT-1001', { status: 'cancelado' })
    expect(atualizado.status).toBe('cancelado')
    expect((await db.orders.get('RPT-1001'))?.status).toBe('cancelado')
  })

  it('não deixa alterar o registro por fora (devolve cópias)', async () => {
    const db = createDb({ driver: memoryDriver() })
    await db.orders.insert(pedido('RPT-1001'))
    const lido = await db.orders.get('RPT-1001')
    lido!.status = 'enviado'
    expect((await db.orders.get('RPT-1001'))?.status).toBe('confirmado')
  })

  it('os dados continuam lá quando o banco é aberto de novo (cache + armazenamento)', async () => {
    const driver = memoryDriver()
    await createDb({ driver }).orders.insert(pedido('RPT-1001'))
    const reaberto = createDb({ driver })
    expect(await reaberto.orders.get('RPT-1001')).toMatchObject({ id: 'RPT-1001' })
  })

  it('recusa id repetido e atualização de registro inexistente', async () => {
    const db = createDb({ driver: memoryDriver() })
    await db.orders.insert(pedido('RPT-1001'))
    await expect(db.orders.insert(pedido('RPT-1001'))).rejects.toThrow(DbError)
    await expect(db.orders.update('RPT-9999', { status: 'cancelado' })).rejects.toThrow(/não foi encontrado/)
  })

  it('usa o driver de armazenamento (mock) para ler e gravar', async () => {
    const driver: StorageDriver = { read: vi.fn(() => null), write: vi.fn() }
    const db = createDb({ driver })
    await db.orders.insert(pedido('RPT-1001'))
    expect(driver.read).toHaveBeenCalledWith('reapta:db:pedidos')
    expect(driver.write).toHaveBeenCalledWith('reapta:db:pedidos', expect.stringContaining('RPT-1001'))
  })

  it('falha do armazenamento vira erro claro e não deixa dado pela metade', async () => {
    const driver: StorageDriver = {
      read: () => null,
      write: vi.fn(() => {
        throw new Error('disco cheio')
      }),
    }
    const db = createDb({ driver })
    await expect(db.orders.insert(pedido('RPT-1001'))).rejects.toThrow('Não foi possível salvar')
    expect(await db.orders.list()).toHaveLength(0)
  })

  it('dado corrompido no armazenamento não quebra: começa vazio', async () => {
    const db = createDb({ driver: memoryDriver({ 'reapta:db:pedidos': '{isso não é json' }) })
    expect(await db.orders.list()).toEqual([])
  })

  it('simula a latência de um servidor', async () => {
    vi.useFakeTimers()
    const db = createDb({ driver: memoryDriver(), latencyMs: 600 })
    let pronto = false
    const p = db.orders.list().then(() => (pronto = true))
    await vi.advanceTimersByTimeAsync(599)
    expect(pronto).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    await p
    expect(pronto).toBe(true)
    vi.useRealTimers()
  })
})
