import { resolveLines, type CartLine } from '../context/cart'
import { products } from '../data/catalog'
import type { CartItem, Product } from '../types'

/** Dados de teste reais, tirados do catálogo (nada inventado). */
export const produto = (slug: string): Product => {
  const p = products.find((x) => x.slug === slug)
  if (!p) throw new Error(`Produto de teste não existe: ${slug}`)
  return p
}

/** Tábua de transferência (1 variante, R$ 198,00) */
export const TABUA = produto('tabua-de-transferencia')
/** Avental branco (R$ 71,25): abaixo do frete grátis */
export const AVENTAL = produto('avental-protetor-imperveavel-beanco')

export const item = (p: Product, quantidade = 1, variante = 0): CartItem => ({
  productId: p.id,
  variantId: p.variants[variante].id,
  quantidade,
})

export const linhas = (...itens: CartItem[]): CartLine[] => resolveLines(itens)

/** Coloca itens no carrinho antes de montar a tela (como se o cliente já tivesse escolhido). */
export const carrinhoSalvo = (...itens: CartItem[]) => localStorage.setItem('reapta:carrinho', JSON.stringify(itens))

export const CLIENTE = { nome: 'Maria Teste', email: 'maria@exemplo.com', telefone: '61999990000' }
export const ENTREGA = { cep: '70040-010', numero: '10' }
