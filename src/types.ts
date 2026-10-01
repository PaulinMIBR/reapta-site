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
