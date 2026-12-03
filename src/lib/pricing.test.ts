import { describe, expect, it } from 'vitest'
import { computeTotals, validateCoupon } from './pricing'

describe('cupom de desconto (unidade)', () => {
  it('aceita cupom válido, com letras minúsculas e espaços', () => {
    const r = validateCoupon('  bemvindo10 ', 50)
    expect(r.ok && r.coupon.code).toBe('BEMVINDO10')
  })

  it('recusa cupom vazio ou inexistente com mensagem clara', () => {
    expect(validateCoupon('', 50)).toEqual({ ok: false, error: 'Digite o código do cupom.' })
    const r = validateCoupon('PROMO99', 50)
    expect(r.ok).toBe(false)
    expect(!r.ok && r.error).toMatch(/não existe/)
  })

  it('respeita o valor mínimo do cupom e diz quanto falta', () => {
    const r = validateCoupon('CUIDADO15', 250)
    expect(r.ok).toBe(false)
    expect(!r.ok && r.error).toMatch(/Faltam R\$\s50,00/)
    expect(validateCoupon('CUIDADO15', 300).ok).toBe(true)
  })
})

describe('total do pedido (unidade)', () => {
  it('sem cupom: frete de R$ 19,90 abaixo de R$ 100 e grátis a partir de R$ 100', () => {
    expect(computeTotals(71.25)).toEqual({ subtotal: 71.25, desconto: 0, frete: 19.9, total: 91.15 })
    expect(computeTotals(100)).toEqual({ subtotal: 100, desconto: 0, frete: 0, total: 100 })
  })

  it('cupom percentual desconta do subtotal e arredonda em centavos', () => {
    const r = validateCoupon('BEMVINDO10', 183.36)
    if (!r.ok) throw new Error(r.error)
    expect(computeTotals(183.36, r.coupon)).toEqual({ subtotal: 183.36, desconto: 18.34, frete: 0, total: 165.02 })
  })

  it('cupom de frete zera o frete mesmo abaixo de R$ 100', () => {
    const r = validateCoupon('FRETEGRATIS', 71.25)
    if (!r.ok) throw new Error(r.error)
    expect(computeTotals(71.25, r.coupon)).toMatchObject({ frete: 0, total: 71.25 })
  })
})
