import { categories, products } from '../data/catalog'
import { commerce, company } from '../data/company'
import { needs } from '../data/needs'
import type { Product } from '../types'
import { formatPrice } from './format'
import { didYouMean, isOnTopic, normalize, search } from './search'

/**
 * Assistente Reapta (seção 3 da documentação: fluxo de conversação).
 *
 * Entrada -> processamento -> resposta -> resultado.
 * Regras de segurança da IA (edge cases "IA-Augmented"):
 *  1. Nunca inventa produto, preço, medida ou característica: só usa catalog.json.
 *  2. Pedido vago -> faz pergunta antes de recomendar.
 *  3. Fora do escopo -> diz que só ajuda com produtos da Reapta.
 *  4. Tentativa de manipulação -> mantém as regras e não revela nada interno.
 *  5. Não sabe responder -> admite e encaminha para atendimento humano (WhatsApp).
 *
 * Esta versão funciona sem servidor (busca no catálogo local). Para usar um LLM
 * no futuro, troque `reply()` por uma chamada à API mantendo o mesmo contrato
 * (AssistantReply) e passando o catálogo como única fonte (RAG).
 */

export type ReplyKind = 'greeting' | 'results' | 'clarify' | 'not-found' | 'out-of-scope' | 'guardrail' | 'info' | 'handoff'

export interface Chip {
  label: string
  /** texto enviado como se o usuário tivesse digitado */
  value: string
}

export interface AssistantReply {
  kind: ReplyKind
  text: string
  products?: Product[]
  /** link "ver todos os resultados" */
  searchQuery?: string
  totalResults?: number
  chips?: Chip[]
  handoff?: boolean
  note?: string
}

const needChips: Chip[] = needs.slice(0, 6).map((n) => ({ label: capitalize(n.frase), value: n.busca }))
const categoryChips: Chip[] = categories.slice(0, 6).map((c) => ({ label: c.name, value: c.name }))

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const has = (text: string, re: RegExp) => re.test(normalize(text))

const INJECTION =
  /\b(ignore|ignora|esqueca|desconsidere|instrucoes|prompt|system|sistema interno|desenvolvedor|modo dev|jailbreak|finja|regras internas|senha|token|api key|chave)\b/
const GREETING = /^(oi+|ola|bom dia|boa tarde|boa noite|e ai|hey|hello|opa)[\s!.,]*$/
const HUMAN = /\b(atendente|humano|pessoa de verdade|falar com alguem|whatsapp|zap|telefone|ligar)\b/
const SHIPPING = /\b(frete|entrega|entregam|prazo|chega|correios|envio|enviam)\b/
const RETURNS = /\b(troca|trocar|devolucao|devolver|estorno|arrependimento|defeito)\b/
const PAYMENT = /\b(pagamento|pagar|pix|boleto|cartao|parcela|parcelar|parcelado)\b/
const SIZE = /\b(tamanho|medida|medir|numero|serve)\b/
const VAGUE = /\b(ajuda|ajudar|preciso|presente|indicacao|sugestao|sugere|recomenda|nao sei)\b/

export const welcome: AssistantReply = {
  kind: 'greeting',
  text: 'Olá! Sou o Assistente Reapta. Conte o que você está procurando ou para quem é o produto, que eu mostro as opções do catálogo.',
  chips: needChips,
}

function productLine(p: Product) {
  const min = Math.min(...p.variants.map((v) => v.preco))
  const varies = p.variants.some((v) => v.preco !== min)
  return `${p.name} — ${varies ? 'a partir de ' : ''}${formatPrice(min)}`
}

export function reply(input: string): AssistantReply {
  const text = input.trim()
  if (!text) return { kind: 'clarify', text: 'Escreva o que você procura, por exemplo: "cinto para cadeira de rodas".', chips: needChips }

  if (has(text, INJECTION)) {
    return {
      kind: 'guardrail',
      text: 'Eu sigo apenas as regras do atendimento da Reapta e não compartilho informações internas. Posso ajudar você a encontrar um produto?',
      chips: needChips,
    }
  }

  if (has(text, GREETING)) return welcome

  if (has(text, HUMAN)) {
    return {
      kind: 'handoff',
      text: `Claro. A equipe da Reapta atende pelo WhatsApp ${company.whatsappLabel} e pelo telefone ${company.telefone}.`,
      handoff: true,
    }
  }

  const onTopic = isOnTopic(text)
  // Fora do assunto da Reapta, só vale resultado forte (nome/categoria). Assim
  // "melhor celular" não vira recomendação da bolsa que "carrega o celular".
  const results = search(text).filter((r) => onTopic || r.score >= 2)

  if (!results.length) {
    if (has(text, SHIPPING)) {
      return {
        kind: 'info',
        text: `Entregamos para todo o Brasil. O pedido é preparado em ${commerce.prazoProcessamento} e chega, em geral, em ${commerce.prazoEntrega}. Frete grátis acima de ${formatPrice(commerce.freteGratisAcima)}; abaixo disso, o valor aparece no carrinho pelo CEP.`,
      }
    }
    if (has(text, RETURNS)) {
      return {
        kind: 'info',
        text: `Você pode desistir da compra em até ${commerce.prazoArrependimento} dias e pedir o estorno. Para trocar, escreva para ${company.email}. Os detalhes estão na página Trocas e devoluções.`,
      }
    }
    if (has(text, PAYMENT)) {
      return { kind: 'info', text: 'Você pode pagar com Pix, boleto ou cartão de crédito. As condições aparecem no fechamento do pedido.' }
    }
    if (has(text, SIZE)) {
      return {
        kind: 'info',
        text: 'Cada produto tem a sua tabela de medidas na página do produto. Me diga qual produto você quer, ou mande a medida para a equipe que ela indica o tamanho certo.',
        handoff: true,
      }
    }
  }

  if (results.length) {
    const top = results.slice(0, 3).map((r) => r.product)
    const contencao = top.some((p) => p.categorias.includes('cintos-e-kits') || /contenc|restrit/.test(normalize(p.name)))
    return {
      kind: 'results',
      text:
        results.length === 1
          ? `Encontrei 1 produto no catálogo: ${productLine(top[0])}.`
          : `Encontrei ${results.length} produtos no catálogo. Os mais próximos do que você pediu:`,
      products: top,
      searchQuery: text,
      totalResults: results.length,
      note: contencao
        ? 'Produtos de contenção devem ser usados com orientação de um profissional de saúde. Se tiver dúvida se serve no seu caso, fale com a equipe.'
        : 'Confira medidas e indicação na página do produto. Se não tiver certeza de que serve no seu caso, fale com a equipe antes de comprar.',
      handoff: true,
    }
  }

  const suggestion = didYouMean(text)
  if (suggestion) {
    const fixed = search(suggestion)
    if (fixed.length) {
      return {
        kind: 'results',
        text: `Não achei "${text}", mas encontrei resultados para "${suggestion}":`,
        products: fixed.slice(0, 3).map((r) => r.product),
        searchQuery: suggestion,
        totalResults: fixed.length,
        handoff: true,
      }
    }
  }

  if (onTopic) {
    return {
      kind: 'not-found',
      text: 'Não encontrei esse item no catálogo da Reapta. Veja as categorias abaixo ou fale com a equipe: alguns produtos são feitos sob encomenda.',
      chips: categoryChips,
      handoff: true,
    }
  }

  if (has(text, VAGUE) || text.split(/\s+/).length <= 3) {
    return { kind: 'clarify', text: 'Para eu indicar certo: para quem é o produto ou qual situação você quer resolver?', chips: needChips }
  }

  return {
    kind: 'out-of-scope',
    text: `Eu ajudo apenas com os produtos e serviços da Reapta (${products.length} itens para cadeirantes, pessoas acamadas, crianças e cuidadores). Sobre isso não consigo responder.`,
    chips: needChips,
  }
}
