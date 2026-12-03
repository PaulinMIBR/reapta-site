import { commerce, company } from '../data/company'
import type { Order, SupportMessage, Ticket } from '../types'
import { reply as assistantReply } from './assistant'
import type { Db } from './db'
import { formatPrice } from './format'
import { STATUS_LABEL } from './orders'
import { normalize } from './search'

/**
 * Suporte com mensagens SIMULADAS.
 *
 * O cliente abre um atendimento (protocolo SUP-xxxx) e conversa. As respostas
 * do "Atendimento Reapta" são geradas por regras, usando dados reais do site:
 * status do pedido no banco simulado, regras da loja (company.ts) e o catálogo
 * (via Assistente Reapta). Tudo fica gravado no banco, como num sistema real.
 */

export const ASSUNTOS = ['Dúvida sobre produto', 'Meu pedido', 'Troca ou devolução', 'Outro assunto'] as const

export class SupportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SupportError'
  }
}

const has = (text: string, re: RegExp) => re.test(normalize(text))

function orderStatusText(order: Order) {
  const base = `O pedido ${order.id} está "${STATUS_LABEL[order.status]}" (total de ${formatPrice(order.total)}).`
  switch (order.status) {
    case 'confirmado':
      return `${base} Ele é preparado em ${commerce.prazoProcessamento} e chega em ${commerce.prazoEntrega}.`
    case 'aguardando-pagamento':
      return `${base} Assim que o boleto for compensado, ele entra em preparação.`
    case 'enviado':
      return `${base} Já está a caminho.`
    case 'cancelado':
      return `${base} Se foi engano, é só fazer um novo pedido.`
  }
}

/** Regras do atendimento simulado. Exportada para teste. */
export async function agentAnswer(texto: string, db: Db): Promise<string> {
  const code = /\bRPT-\d{4,}\b/i.exec(texto)?.[0]?.toUpperCase()
  if (code) {
    const order = await db.orders.get(code)
    return order
      ? orderStatusText(order)
      : `Não encontrei o pedido ${code}. Confira o número no e-mail de confirmação ou em "Meus pedidos".`
  }
  if (has(texto, /\b(cancelar|cancela|cancelamento)\b/)) {
    return 'Você mesmo pode cancelar em "Meus pedidos" enquanto o pedido não foi enviado. Se preferir, me passe o número (ex.: RPT-1001) que eu confiro.'
  }
  if (has(texto, /\b(pedido|compra|comprei|status|rastreio|rastrear|chegou|chega)\b/)) {
    return 'Me passe o número do pedido (começa com RPT-, por exemplo RPT-1001) que eu confiro para você.'
  }
  if (has(texto, /\b(troca|trocar|devolucao|devolver|defeito|estorno)\b/)) {
    return `Você pode desistir da compra em até ${commerce.prazoArrependimento} dias após receber. Para trocar, escreva para ${company.email} com o número do pedido e uma foto do produto.`
  }
  if (has(texto, /\b(obrigad[oa]|valeu|resolvido|era isso)\b/)) {
    return 'Por nada! Se precisar de mais alguma coisa, é só escrever aqui. Pode encerrar o atendimento quando quiser.'
  }

  // Pergunta sobre produto: usa o Assistente Reapta (só catálogo real).
  const r = assistantReply(texto)
  if (r.kind === 'results' && r.products?.length) {
    const lista = r.products.map((p) => `• ${p.name}`).join('\n')
    return `Encontrei no catálogo:\n${lista}\n${r.note ?? ''}`.trim()
  }
  if (r.kind === 'info') return r.text

  return `Recebi sua mensagem. Uma pessoa da equipe continua este atendimento pelo WhatsApp ${company.whatsappLabel} em horário comercial.`
}

export interface SupportOptions {
  now?: () => Date
}

export function createSupportService(db: Db, { now = () => new Date() }: SupportOptions = {}) {
  let seq = 0
  const message = (autor: SupportMessage['autor'], texto: string): SupportMessage => ({
    id: `${now().getTime()}-${++seq}`,
    autor,
    texto,
    em: now().toISOString(),
  })

  return {
    /** Entrar em contato com o suporte: abre o atendimento e já recebe a primeira resposta. */
    async open(input: { nome: string; assunto: string; mensagem: string }): Promise<Ticket> {
      const nome = input.nome.trim()
      const mensagem = input.mensagem.trim()
      if (!nome) throw new SupportError('Digite seu nome.')
      if (mensagem.length < 5) throw new SupportError('Escreva sua mensagem (pelo menos 5 letras).')

      const all = await db.tickets.list()
      const id = `SUP-${1001 + all.length}`
      const saudacao = `Olá, ${nome.split(/\s+/)[0]}! Aqui é o Atendimento Reapta. Seu protocolo é ${id}.`
      const ticket: Ticket = {
        id,
        nome,
        assunto: input.assunto,
        status: 'aberto',
        criadoEm: now().toISOString(),
        mensagens: [message('cliente', mensagem), message('atendimento', `${saudacao}\n${await agentAnswer(mensagem, db)}`)],
      }
      return db.tickets.insert(ticket)
    },

    /** Simular mensagens: grava a mensagem do cliente e a resposta do atendimento. */
    async send(ticketId: string, texto: string): Promise<Ticket> {
      const ticket = await db.tickets.get(ticketId)
      if (!ticket) throw new SupportError(`Atendimento ${ticketId} não encontrado.`)
      if (ticket.status === 'encerrado') throw new SupportError('Este atendimento foi encerrado. Abra um novo para continuar.')
      const clean = texto.trim()
      if (!clean) throw new SupportError('Escreva uma mensagem.')
      const resposta = await agentAnswer(clean, db)
      return db.tickets.update(ticketId, { mensagens: [...ticket.mensagens, message('cliente', clean), message('atendimento', resposta)] })
    },

    async close(ticketId: string): Promise<Ticket> {
      const ticket = await db.tickets.get(ticketId)
      if (!ticket) throw new SupportError(`Atendimento ${ticketId} não encontrado.`)
      return db.tickets.update(ticketId, {
        status: 'encerrado',
        mensagens: [...ticket.mensagens, message('atendimento', `Atendimento ${ticketId} encerrado. Obrigado pelo contato!`)],
      })
    },

    get: (id: string) => db.tickets.get(id),
  }
}

export type SupportService = ReturnType<typeof createSupportService>
