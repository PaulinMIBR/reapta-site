import { commerce } from '../data/company'

/**
 * Cupons e cálculo do total do pedido.
 *
 * Os cupons abaixo são de DEMONSTRAÇÃO (a Reapta não informou cupons reais).
 * Na loja real os cupons ficam cadastrados na plataforma de pagamento.
 */
export interface Coupon {
  code: string
  descricao: string
  tipo: 'percentual' | 'frete'
  /** porcentagem de desconto (tipo "percentual") */
  valor: number
  /** subtotal mínimo para valer */
  minimo: number
}

export const COUPONS: Coupon[] = [
  { code: 'BEMVINDO10', descricao: '10% de desconto', tipo: 'percentual', valor: 10, minimo: 0 },
  { code: 'CUIDADO15', descricao: '15% de desconto em compras a partir de R$ 300,00', tipo: 'percentual', valor: 15, minimo: 300 },
  { code: 'FRETEGRATIS', descricao: 'frete grátis em qualquer valor', tipo: 'frete', valor: 0, minimo: 0 },
]

export type CouponResult = { ok: true; coupon: Coupon } | { ok: false; error: string }

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export function validateCoupon(raw: string, subtotal: number): CouponResult {
  const code = raw.trim().toUpperCase()
  if (!code) return { ok: false, error: 'Digite o código do cupom.' }
  const coupon = COUPONS.find((c) => c.code === code)
  if (!coupon) return { ok: false, error: `O cupom "${code}" não existe. Confira as letras e tente de novo.` }
  if (subtotal < coupon.minimo) {
    return {
      ok: false,
      error: `O cupom ${code} vale para compras a partir de ${brl(coupon.minimo)}. Faltam ${brl(coupon.minimo - subtotal)}.`,
    }
  }
  return { ok: true, coupon }
}

export interface Totals {
  subtotal: number
  desconto: number
  frete: number
  total: number
}

const round = (n: number) => Math.round(n * 100) / 100

/** Frete grátis acima do mínimo (sobre o subtotal, antes do desconto); cupom pode dar desconto ou zerar o frete. */
export function computeTotals(subtotal: number, coupon?: Coupon | null): Totals {
  const freteBase = subtotal >= commerce.freteGratisAcima ? 0 : commerce.freteDemonstracao
  const desconto = coupon?.tipo === 'percentual' ? round((subtotal * coupon.valor) / 100) : 0
  const frete = coupon?.tipo === 'frete' ? 0 : freteBase
  return { subtotal: round(subtotal), desconto, frete, total: round(subtotal - desconto + frete) }
}
