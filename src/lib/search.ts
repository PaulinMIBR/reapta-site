import { categories, products as allProducts } from '../data/catalog'
import type { Product } from '../types'

/**
 * Busca do catálogo (Histórias 1.2 e edge cases 1 e 2):
 * - ignora acentos e maiúsculas ("tabua" acha "Tábua")
 * - tolera erro de digitação ("cadera" acha "cadeira")
 * - entende sinônimos do dia a dia ("cadeirante", "acamado", "não consigo segurar")
 * - sugere o termo certo quando nada é encontrado ("Você quis dizer...")
 * Tudo roda no navegador, sem servidor.
 */

const STOPWORDS = new Set(
  'a o as os um uma uns umas de da do das dos para pra pro com sem e ou em no na nos nas que por meu minha meus minhas seu sua preciso quero procuro procurando algo alguem alguma algum produto produtos coisa tem voce voces me eu ele ela tipo uso usar ter fazer mais muito pouco bem sobre como qual quais isso esse essa este esta qual melhor pior hoje dia dias comprar compra onde quando quanto quanta custa bom boa ola oi obrigado obrigada favor gostaria saber'.split(
    ' ',
  ),
)

/** termo do cliente -> palavras que aparecem no catálogo */
const SYNONYMS: Record<string, string[]> = {
  cadeirante: ['cadeira', 'roda'],
  rodas: ['roda'],
  acamado: ['acamado', 'cama', 'hospitalar'],
  acamada: ['acamado', 'cama', 'hospitalar'],
  cama: ['cama', 'acamado'],
  idoso: ['idoso', 'acamado'],
  idosa: ['idoso', 'acamado'],
  avo: ['idoso'],
  vovo: ['idoso'],
  tetraplegico: ['tetraplegico', 'luva', 'preensao'],
  tetraplegia: ['tetraplegico', 'luva', 'preensao'],
  mao: ['luva', 'mao'],
  segurar: ['luva', 'preensao'],
  pegar: ['luva', 'preensao'],
  crianca: ['infantil'],
  filho: ['infantil'],
  filha: ['infantil'],
  bebe: ['infantil'],
  banho: ['trocador', 'avental', 'impermeavel'],
  higiene: ['trocador', 'avental', 'impermeavel'],
  fralda: ['trocador', 'fralda'],
  comer: ['babador', 'alimentacao'],
  comida: ['babador', 'alimentacao'],
  alimentar: ['babador', 'alimentacao'],
  queda: ['cinto', 'colete', 'contencao'],
  cair: ['cinto', 'colete', 'contencao'],
  escorregar: ['cinto', 'pelvico', 'contencao'],
  transferir: ['transferencia', 'tabua', 'faixa'],
  levantar: ['transferencia', 'faixa'],
  urina: ['coletor', 'urina', 'sonda'],
  sonda: ['coletor', 'sonda'],
  xixi: ['coletor', 'urina'],
  mochila: ['bolsa'],
  clinica: ['contencao', 'kit', 'hospitalar'],
  hospital: ['contencao', 'kit', 'hospitalar'],
  pe: ['pe', 'tornozelo'],
  agitado: ['contencao', 'restritor'],
  agitacao: ['contencao', 'restritor'],
  surto: ['contencao', 'restritor'],
  academia: ['academia', 'luva'],
  exercicio: ['academia', 'atividade', 'luva'],
}

export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/contens/g, 'contenc') // a loja usa "contensão" e "contenção"
    .replace(/[^a-z0-9\s]/g, ' ')
}

/** Radical simples para plural/singular em português. */
function stem(token: string) {
  if (token.length <= 3) return token
  if (token.endsWith('oes') || token.endsWith('aes')) return token.slice(0, -3) + 'ao'
  if (token.endsWith('ais')) return token.slice(0, -3) + 'al'
  if (token.endsWith('res') || token.endsWith('zes')) return token.slice(0, -2)
  if (token.endsWith('s')) return token.slice(0, -1)
  return token
}

function tokenize(text: string) {
  return normalize(text)
    .split(/\s+/)
    .filter((t) => t && !STOPWORDS.has(t))
    .map(stem)
}

function levenshtein(a: string, b: string, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      best = Math.min(best, cur[j])
    }
    if (best > max) return max + 1
    prev = cur
  }
  return prev[b.length]
}

const allowedTypos = (t: string) => (t.length >= 8 ? 2 : t.length >= 4 ? 1 : 0)

/** quão bem a palavra buscada casa com uma palavra do catálogo (0 a 1) */
function similarity(query: string, word: string) {
  if (query === word) return 1
  if (query.length >= 4 && word.startsWith(query)) return 0.85
  const max = allowedTypos(query)
  if (max && levenshtein(query, word, max) <= max) return 0.6
  return 0
}

type Indexed = { product: Product; words: Map<string, number> }

function buildIndex(list: Product[]): Indexed[] {
  return list.map((product) => {
    const words = new Map<string, number>()
    const add = (text: string, weight: number) => {
      for (const w of tokenize(text)) words.set(w, Math.max(words.get(w) ?? 0, weight))
    }
    add(product.name, 3)
    product.categorias.forEach((slug) => add(categories.find((c) => c.slug === slug)?.name ?? '', 2))
    add([...product.intro, ...(product.sections.indicacao ?? []), ...(product.sections.caracteristicas ?? [])].join(' '), 1)
    return { product, words }
  })
}

const defaultIndex = buildIndex(allProducts)
const vocabulary = new Set(defaultIndex.flatMap((d) => [...d.words.keys()]))
/** só palavras de nomes de produto e categorias: define o "assunto" da Reapta */
const topicWords = [...new Set(defaultIndex.flatMap((d) => [...d.words].filter(([, w]) => w >= 2).map(([k]) => k)))]

export interface SearchResult {
  product: Product
  score: number
}

export function search(query: string, list?: Product[]): SearchResult[] {
  const terms = tokenize(query)
  if (!terms.length) return []
  const index = list ? buildIndex(list) : defaultIndex

  const scored = index.map(({ product, words }) => {
    let score = 0
    let matched = 0
    for (const term of terms) {
      const variants = [term, ...(SYNONYMS[term] ?? []).map(stem)]
      let best = 0
      for (const [i, v] of variants.entries()) {
        const factor = i === 0 ? 1 : 0.8
        for (const [word, weight] of words) {
          const s = similarity(v, word) * weight * factor
          if (s > best) best = s
        }
      }
      if (best > 0) matched++
      score += best
    }
    // Nome que começa com o termo buscado vem antes ("tábua" -> Tábua antes de Capa para tábua)
    const name = tokenize(product.name)
    if (score > 0 && similarity(terms[0], name[0] ?? '') >= 0.85) score += 1
    score -= name.length * 0.01
    return { product, score, matched }
  })

  const hits = scored.filter((r) => r.matched > 0)
  const maxMatched = Math.max(0, ...hits.map((r) => r.matched))
  return hits
    .filter((r) => r.matched === maxMatched)
    .sort((a, b) => b.score - a.score || a.product.name.localeCompare(b.product.name, 'pt-BR'))
    .map(({ product, score }) => ({ product, score }))
}

/** "cadera de rodaz" -> "cadeira de roda" quando a busca não acha nada. */
export function didYouMean(query: string): string | null {
  let changed = false
  const fixed = normalize(query)
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const t = stem(raw)
      if (STOPWORDS.has(raw) || vocabulary.has(t) || SYNONYMS[t]) return raw
      let best: string | null = null
      let bestDist = 3
      for (const word of vocabulary) {
        const d = levenshtein(t, word, 2)
        if (d < bestDist) {
          best = word
          bestDist = d
        }
      }
      // Palavras curtas ("avó", "pé") não são corrigidas: com 3 letras quase
      // tudo fica a 1 letra de distância e a correção vira outra palavra.
      if (best && allowedTypos(t) > 0 && bestDist <= allowedTypos(t)) {
        changed = true
        return best
      }
      return raw
    })
    .join(' ')
  return changed ? fixed : null
}

/** A frase fala de algo que a Reapta vende? Usado pelo assistente. */
export function isOnTopic(text: string) {
  return tokenize(text).some((t) => SYNONYMS[t] || topicWords.some((w) => similarity(t, w) >= 0.6))
}
