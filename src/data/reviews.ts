/**
 * Avaliações de clientes (História 3.1).
 *
 * Está vazio de propósito: a documentação proíbe inventar dados de clientes (seção 5.7).
 * Quando a Reapta enviar avaliações reais (com autorização do cliente), adicione aqui.
 * O site já mostra a seção e o estado vazio corretamente.
 */
export interface Review {
  productSlug: string
  autor: string // primeiro nome + cidade/UF, ex.: "Ana, Brasília-DF"
  nota: 1 | 2 | 3 | 4 | 5
  texto: string
  data: string // AAAA-MM-DD
}

export const reviews: Review[] = []

export const reviewsFor = (slug: string) => reviews.filter((r) => r.productSlug === slug)
