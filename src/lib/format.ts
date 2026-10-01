const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatPrice = (value: number) => brl.format(value)

/** Lê o preço por extenso para leitores de tela: "R$ 198,00" -> "198 reais". */
export function priceForScreenReader(value: number) {
  const reais = Math.floor(value)
  const centavos = Math.round((value - reais) * 100)
  return centavos ? `${reais} reais e ${centavos} centavos` : `${reais} reais`
}

export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
