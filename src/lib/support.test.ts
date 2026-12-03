import { describe, expect, it } from 'vitest'
import { CLIENTE, ENTREGA, item, linhas, TABUA } from '../test/fixtures'
import { createDb, memoryDriver } from './db'
import { createOrderService } from './orders'
import { agentAnswer, createSupportService, SupportError } from './support'

const novo = () => {
  const db = createDb({ driver: memoryDriver() })
  return { db, support: createSupportService(db), orders: createOrderService(db) }
}

describe('atendimento simulado: respostas (unidade)', () => {
  it('consulta o status real do pedido no banco', async () => {
    const { db, orders } = novo()
    await orders.finalize({ lines: linhas(item(TABUA)), cliente: CLIENTE, entrega: ENTREGA, pagamento: 'pix' })
    expect(await agentAnswer('qual o status do pedido rpt-1001?', db)).toMatch(/RPT-1001 está "Confirmado"/)
    expect(await agentAnswer('e o RPT-5555?', db)).toMatch(/Não encontrei o pedido RPT-5555/)
  })

  it('pede o número quando o cliente fala do pedido sem informar', async () => {
    const { db } = novo()
    expect(await agentAnswer('meu pedido não chegou', db)).toMatch(/número do pedido/)
  })

  it('explica troca e cancelamento com as regras da loja', async () => {
    const { db } = novo()
    expect(await agentAnswer('quero trocar o produto', db)).toMatch(/7 dias/)
    expect(await agentAnswer('como faço para cancelar?', db)).toMatch(/Meus pedidos/)
  })

  it('responde sobre produtos só com o catálogo real', async () => {
    const { db } = novo()
    const r = await agentAnswer('tábua de transferência', db)
    expect(r).toContain(TABUA.name)
  })

  it('sem resposta pronta, encaminha para uma pessoa', async () => {
    const { db } = novo()
    expect(await agentAnswer('qual a capital da frança', db)).toMatch(/pessoa da equipe/)
  })
})

describe('atendimento simulado: conversa (unidade)', () => {
  it('abre com protocolo, grava a mensagem e a primeira resposta', async () => {
    const { support, db } = novo()
    const t = await support.open({ nome: 'Maria Teste', assunto: 'Meu pedido', mensagem: 'Quero saber do meu pedido' })
    expect(t.id).toBe('SUP-1001')
    expect(t.mensagens.map((m) => m.autor)).toEqual(['cliente', 'atendimento'])
    expect(t.mensagens[1].texto).toMatch(/Olá, Maria! .* protocolo é SUP-1001/)
    expect(await db.tickets.get('SUP-1001')).toEqual(t)
  })

  it('cada mensagem do cliente recebe uma resposta e tudo fica salvo', async () => {
    const { support } = novo()
    await support.open({ nome: 'Maria', assunto: 'Outro assunto', mensagem: 'Olá, bom dia' })
    const t = await support.send('SUP-1001', 'quero trocar')
    expect(t.mensagens).toHaveLength(4)
    expect(t.mensagens.at(-1)).toMatchObject({ autor: 'atendimento', texto: expect.stringMatching(/7 dias/) })
  })

  it('valida os dados e não aceita mensagem em atendimento encerrado', async () => {
    const { support } = novo()
    await expect(support.open({ nome: '', assunto: 'Outro assunto', mensagem: 'Olá, tudo bem?' })).rejects.toThrow(SupportError)
    await expect(support.open({ nome: 'Maria', assunto: 'Outro assunto', mensagem: 'oi' })).rejects.toThrow(/pelo menos 5/)
    await support.open({ nome: 'Maria', assunto: 'Outro assunto', mensagem: 'Olá, bom dia' })
    const fechado = await support.close('SUP-1001')
    expect(fechado.status).toBe('encerrado')
    await expect(support.send('SUP-1001', 'ainda está aí?')).rejects.toThrow(/encerrado/)
  })
})
