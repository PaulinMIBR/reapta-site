import { commerce } from '../data/company'

export interface Address {
  cep: string
  logradouro: string
  bairro: string
  cidade: string
  uf: string
}

export interface ShippingQuote {
  valor: number
  gratis: boolean
  prazo: string
  endereco: Address
}

export class ShippingError extends Error {}

export const onlyDigits = (s: string) => s.replace(/\D/g, '')
export const formatCep = (s: string) => onlyDigits(s).slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2')
export const isValidCep = (s: string) => onlyDigits(s).length === 8

/** Consulta o endereço no ViaCEP (API pública e gratuita dos Correios). */
export async function lookupCep(cep: string, signal?: AbortSignal): Promise<Address> {
  if (!isValidCep(cep)) throw new ShippingError('Digite um CEP com 8 números.')
  let data: Record<string, string>
  try {
    const res = await fetch(`https://viacep.com.br/ws/${onlyDigits(cep)}/json/`, { signal })
    if (!res.ok) throw new Error()
    data = await res.json()
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ShippingError('Não foi possível calcular o frete. Tente novamente.')
  }
  if ('erro' in data) throw new ShippingError('CEP não encontrado. Confira os números e tente de novo.')
  return { cep: formatCep(cep), logradouro: data.logradouro, bairro: data.bairro, cidade: data.localidade, uf: data.uf }
}

/**
 * Frete de DEMONSTRAÇÃO: grátis acima de R$ 100 (regra dos wireframes),
 * valor fixo abaixo disso. A loja real calcula na plataforma (Nuvemshop/Correios).
 */
export async function quoteShipping(cep: string, subtotal: number, sobEncomendaDias = 0, signal?: AbortSignal): Promise<ShippingQuote> {
  const endereco = await lookupCep(cep, signal)
  const gratis = subtotal >= commerce.freteGratisAcima
  const prazo = sobEncomendaDias
    ? `Produção sob encomenda (${sobEncomendaDias} dias) + ${commerce.prazoEntrega}`
    : commerce.prazoEntrega
  return { valor: gratis ? 0 : commerce.freteDemonstracao, gratis, prazo, endereco }
}
