import type { Category, Product, Variant } from '../types'
import raw from './catalog.json'
import { altPrincipal, revisados } from './alt-text'

/**
 * Catálogo gerado por `npm run sync:catalog` a partir de reapta.com.br.
 * Não edite catalog.json à mão: ajuste o script ou crie overrides aqui.
 */
/** Foto principal recebe o texto alternativo descritivo de alt-text.ts. */
export const products = (raw.produtos as Product[]).map((p) => {
  const alt = altPrincipal[p.slug]
  if (!alt || !p.imagens.length) return p
  const [first, ...rest] = p.imagens
  return { ...p, imagens: [{ ...first, alt, revisado: revisados.has(p.slug) }, ...rest] }
})
export const categories = raw.categorias as Category[]
export const catalogSyncedAt = raw.sincronizadoEm

/** Descrições curtas de cada categoria (texto da equipe, revisado). */
export const categoryInfo: Record<string, { resumo: string }> = {
  'bolsas-inclusivas': { resumo: 'Bolsas que se prendem à cadeira de rodas e discretas para coletor de urina.' },
  'transferencia-e-apoio': { resumo: 'Tábuas, faixas e cadeira para tirar e colocar alguém da cama ou da cadeira com segurança.' },
  'cuidados-pessoais': { resumo: 'Aventais, babador e trocador impermeáveis para alimentação e higiene.' },
  'home-care': { resumo: 'Itens para quem cuida de uma pessoa acamada em casa.' },
  infantil: { resumo: 'Cintos, coletes, luvas e kits em tamanho infantil.' },
  'luvas-inclusivas': { resumo: 'Luvas para segurar objetos (preensão) e luvas de proteção das mãos.' },
  'cadeira-de-rodas': { resumo: 'Cintos de segurança, coletes e contensores para ficar estável na cadeira.' },
  'cintos-e-kits': { resumo: 'Kits de contenção mecânica para cama hospitalar, maca e prancha. Uso profissional.' },
}

export const getProduct = (slug: string) => products.find((p) => p.slug === slug)
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug)
export const productsIn = (slug: string) => products.filter((p) => p.categorias.includes(slug))

export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.preco))
export const hasDiscount = (v: Variant) => v.precoOriginal !== null && v.precoOriginal > v.preco
export const discountPercent = (v: Variant) =>
  v.precoOriginal ? Math.round((1 - v.preco / v.precoOriginal) * 100) : 0
export const totalStock = (p: Product) =>
  p.variants.reduce((sum, v) => sum + (v.estoque ?? 0), 0)
export const isAvailable = (p: Product) => p.variants.some((v) => v.disponivel)

/** Nome das opções de variante: "Tamanho" para P/M/G/GG, "Modelo" para o resto. */
export function optionLabel(values: string[]) {
  return values.every((v) => /^(P|M|G|GG|XG|Infantil|Adulto|Único)$/i.test(v)) ? 'Tamanho' : 'Modelo'
}

export function sizesOf(p: Product) {
  return [...new Set(p.variants.flatMap((v) => v.opcoes.filter((o) => /^(P|M|G|GG)$/.test(o))))]
}

export function sideOf(p: Product): ('Direita' | 'Esquerda')[] {
  const all = p.variants.flatMap((v) => v.opcoes).join(' ').toLowerCase()
  const sides: ('Direita' | 'Esquerda')[] = []
  if (all.includes('direita')) sides.push('Direita')
  if (all.includes('esquerda')) sides.push('Esquerda')
  return sides
}

/** Produtos em destaque na home: os que estão com desconto, completados pelos mais versáteis. */
export const featured = (() => {
  const onSale = products.filter((p) => p.variants.some(hasDiscount))
  const versatile = products.filter((p) => p.categorias.length > 1 && !onSale.includes(p))
  return [...onSale, ...versatile].filter((p) => p.imagens.length > 0).slice(0, 8)
})()
