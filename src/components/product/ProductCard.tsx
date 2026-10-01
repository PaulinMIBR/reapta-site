import { Check, Clock, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCategory, sizesOf } from '../../data/catalog'
import { MAX_COMPARE, useStore } from '../../context/StoreContext'
import type { Product } from '../../types'
import { SafeImage } from '../ui/SafeImage'
import { DiscountBadge, Price } from './Price'

/**
 * Card de produto padronizado (História 1.1): foto, nome, preço, disponibilidade.
 * O card inteiro é clicável via link do título (um único link por card, bom para
 * leitor de tela). "Comparar" é um botão separado, fora do link.
 */
export function ProductCard({ product, headingLevel = 3 }: { product: Product; headingLevel?: 2 | 3 }) {
  const { compare, toggleCompare, notify } = useStore()
  const cheapest = product.variants.reduce((a, b) => (b.preco < a.preco ? b : a))
  const varies = product.variants.some((v) => v.preco !== cheapest.preco)
  const sizes = sizesOf(product)
  const category = getCategory(product.categorias[0])
  const comparing = compare.includes(product.id)
  const Heading = `h${headingLevel}` as const

  const onCompare = () => {
    const ok = toggleCompare(product.id)
    if (!ok) notify({ tone: 'warning', message: `Você pode comparar até ${MAX_COMPARE} produtos.`, action: { label: 'Ver comparação', to: '/comparar' } })
    else if (!comparing) notify({ tone: 'info', message: 'Produto incluído na comparação.', action: { label: 'Comparar agora', to: '/comparar' } })
  }

  return (
    <article className="card group relative flex h-full flex-col overflow-hidden transition duration-200 hover:border-line-strong hover:shadow-md">
      <div className="relative aspect-square bg-white">
        <SafeImage
          src={product.imagens[0]?.src}
          alt=""
          width={640}
          height={640}
          className="size-full object-contain p-3 transition duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          <DiscountBadge variant={cheapest} />
          {product.flags.sobEncomenda && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-1 text-sm font-semibold text-warning">
              <Clock aria-hidden className="size-3.5" /> Sob encomenda
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 border-t border-line p-4">
        {category && <p className="text-sm text-muted">{category.name}</p>}
        <Heading className="text-base leading-snug font-semibold">
          <Link
            to={`/produto/${product.slug}`}
            className="text-ink no-underline after:absolute after:inset-0 after:content-[''] hover:underline"
          >
            {product.name}
          </Link>
        </Heading>
        {sizes.length > 0 && <p className="text-sm text-muted">Tamanhos: {sizes.join(', ')}</p>}
        <div className="mt-auto pt-2">
          <Price variant={cheapest} from={varies} />
        </div>
      </div>

      <div className="relative z-10 border-t border-line px-4 py-1">
        <button
          type="button"
          onClick={onCompare}
          aria-pressed={comparing}
          className="inline-flex min-h-11 w-full items-center gap-2 text-sm font-medium text-ink"
        >
          <span
            aria-hidden
            className={`grid size-5 place-items-center rounded border-2 ${comparing ? 'border-ink bg-ink text-white' : 'border-line-strong'}`}
          >
            {comparing ? <Check className="size-3.5" /> : <Plus className="size-3.5 text-muted" />}
          </span>
          {comparing ? 'Na comparação' : 'Comparar'}
          <span className="sr-only"> {product.name}</span>
        </button>
      </div>
    </article>
  )
}

export function ProductGrid({ products, headingLevel }: { products: Product[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}
