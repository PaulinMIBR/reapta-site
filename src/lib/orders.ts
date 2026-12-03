import type { CartLine } from '../context/cart'
import { subtotalOf } from '../context/cart'
import type { Order, OrderStatus, PaymentMethod } from '../types'
import type { Db } from './db'
import { computeTotals, validateCoupon, type Coupon } from './pricing'

/**
 * Serviço de pedidos: finalizar venda e cancelar venda.
 * Grava no banco simulado (src/lib/db.ts); nenhum pagamento é processado.
 */

export class OrderError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'OrderError'
  }
}

export interface CheckoutInput {
  lines: CartLine[]
  cliente: Order['cliente']
  entrega: Order['entrega']
  pagamento: PaymentMethod
  cupom?: string | null
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  confirmado: 'Confirmado',
  'aguardando-pagamento': 'Aguardando pagamento',
  enviado: 'Enviado',
  cancelado: 'Cancelado',
}

/** Pedido enviado não pode ser cancelado pelo site: vira troca/devolução com a equipe. */
export const canCancel = (o: Order) => o.status === 'confirmado' || o.status === 'aguardando-pagamento'

export function createOrderService(db: Db, now: () => Date = () => new Date()) {
  async function nextId() {
    const all = await db.orders.list()
    return `RPT-${1001 + all.length}`
  }

  return {
    /** Finalizar venda: valida, aplica cupom, congela os preços e grava o pedido. */
    async finalize(input: CheckoutInput): Promise<Order> {
      if (!input.lines.length) throw new OrderError('O carrinho está vazio.')
      const subtotal = subtotalOf(input.lines)

      let coupon: Coupon | null = null
      if (input.cupom) {
        const result = validateCoupon(input.cupom, subtotal)
        if (!result.ok) throw new OrderError(result.error)
        coupon = result.coupon
      }

      const order: Order = {
        id: await nextId(),
        // boleto só confirma depois de pago; Pix e cartão são aprovados na hora (simulação)
        status: input.pagamento === 'boleto' ? 'aguardando-pagamento' : 'confirmado',
        criadoEm: now().toISOString(),
        itens: input.lines.map((l) => ({
          productId: l.product.id,
          variantId: l.variant.id,
          nome: l.product.name,
          opcoes: l.variant.opcoes,
          quantidade: l.item.quantidade,
          precoUnitario: l.variant.preco,
          total: l.total,
        })),
        cliente: input.cliente,
        entrega: input.entrega,
        pagamento: input.pagamento,
        cupom: coupon?.code ?? null,
        ...computeTotals(subtotal, coupon),
      }
      return db.orders.insert(order)
    },

    /** Cancelar venda. */
    async cancel(id: string, motivo: string): Promise<Order> {
      const order = await db.orders.get(id)
      if (!order) throw new OrderError(`Não encontramos o pedido ${id}.`)
      if (order.status === 'cancelado') throw new OrderError(`O pedido ${id} já está cancelado.`)
      if (!canCancel(order)) {
        throw new OrderError(`O pedido ${id} já foi enviado. Para devolver, fale com o suporte.`)
      }
      return db.orders.update(id, { status: 'cancelado', canceladoEm: now().toISOString(), motivoCancelamento: motivo })
    },

    /** Pedidos do mais novo para o mais antigo. */
    async list(): Promise<Order[]> {
      const all = await db.orders.list()
      return all.sort((a, b) => b.criadoEm.localeCompare(a.criadoEm) || b.id.localeCompare(a.id))
    },

    get: (id: string) => db.orders.get(id),
  }
}

export type OrderService = ReturnType<typeof createOrderService>
