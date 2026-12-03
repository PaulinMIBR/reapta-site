export type SectionKey = 'caracteristicas' | 'indicacao' | 'material' | 'medidas' | 'tamanhos' | 'uso' | 'cuidados' | 'observacao'

export interface ProductImage {
  src: string
  /** versão de 320px para telas pequenas (srcset) */
  srcPequena?: string
  alt: string
  /** true quando a equipe de acessibilidade revisou o texto alternativo */
  revisado: boolean
}

export interface Variant {
  id: string
  opcoes: string[]
  preco: number
  precoOriginal: number | null
  estoque: number | null
  disponivel: boolean
}

export interface Product {
  id: string
  slug: string
  name: string
  codigo: string | null
  intro: string[]
  sections: Partial<Record<SectionKey, string[]>>
  faq: { pergunta: string; resposta: string }[]
  flags: { sobEncomenda: boolean; entregaImediata: boolean; prazoEncomenda: number | null }
  variants: Variant[]
  categorias: string[]
  imagens: ProductImage[]
}

export interface Category {
  slug: string
  name: string
}

export interface CartItem {
  productId: string
  variantId: string
  quantidade: number
}

/* ---------- Venda e suporte (simulados no banco em cache, ver src/lib/db.ts) ---------- */

export type PaymentMethod = 'pix' | 'cartao' | 'boleto'
export type OrderStatus = 'confirmado' | 'aguardando-pagamento' | 'enviado' | 'cancelado'

export interface OrderItem {
  productId: string
  variantId: string
  nome: string
  opcoes: string[]
  quantidade: number
  /** preço no momento da compra (não muda se o catálogo mudar depois) */
  precoUnitario: number
  total: number
}

export interface Order {
  id: string
  status: OrderStatus
  criadoEm: string
  itens: OrderItem[]
  cliente: { nome: string; email: string; telefone: string }
  entrega: { cep: string; rua?: string; numero: string; complemento?: string }
  pagamento: PaymentMethod
  cupom: string | null
  subtotal: number
  desconto: number
  frete: number
  total: number
  canceladoEm?: string
  motivoCancelamento?: string
}

export interface SupportMessage {
  id: string
  autor: 'cliente' | 'atendimento'
  texto: string
  em: string
}

export interface Ticket {
  id: string
  nome: string
  assunto: string
  status: 'aberto' | 'encerrado'
  criadoEm: string
  mensagens: SupportMessage[]
}
