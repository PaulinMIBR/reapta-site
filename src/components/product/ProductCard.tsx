import { Clock, Scale } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCategory, sizesOf } from '../../data/catalog'
import { MAX_COMPARE, useStore } from '../../context/StoreContext'
import type { Product } from '../../types'
import { SafeImage } from '../ui/SafeImage'
import { DiscountBadge, Price } from './Price'

/**
 * Card de produto padronizado (História 1.1): foto, nome, preço, disponibilidade.
 * O card inteiro é clicável pelo link do título (um link por card, bom para
 * leitor de tela). "Comparar" é um botão separado, acima do link.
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
    if (!ok)
      notify({
        tone: 'warning',
        message: `Você pode comparar até ${MAX_COMPARE} produtos.`,
        action: { label: 'Ver comparação', to: '/comparar' },
      })
    else if (!comparing)
      notify({ tone: 'info', message: 'Produto incluído na comparação.', action: { label: 'Comparar agora', to: '/comparar' } })
  }

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-canvas transition duration-300 ease-[var(--ease-out-expo)] group-hover:-translate-y-1 group-hover:shadow-[var(--shadow-lift)]">
        <SafeImage
          src={product.imagens[0]?.src}
          small={product.imagens[0]?.srcPequena}
          sizes="(max-width: 768px) 45vw, 300px"
          alt=""
          width={640}
          height={640}
          className="aspect-square w-full object-contain p-5 mix-blend-multiply transition duration-500 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          <DiscountBadge variant={cheapest} />
          {product.flags.sobEncomenda && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-sm font-semibold text-warning">
              <Clock aria-hidden className="size-3.5" /> Sob encomenda
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onCompare}
          aria-pressed={comparing}
          aria-label={`${comparing ? 'Tirar da comparação' : 'Comparar'}: ${product.name}`}
          title={comparing ? 'Na comparação' : 'Comparar'}
          className="absolute top-2 right-2 z-10 grid size-11 place-items-center rounded-full bg-white text-ink shadow-[var(--shadow-card)] transition hover:scale-105 aria-pressed:bg-ink aria-pressed:text-white"
        >
          <Scale aria-hidden className="size-5" />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-1 px-1 pt-4">
        {category && <p className="text-sm text-muted">{category.name}</p>}
        <Heading className="text-base leading-snug font-semibold tracking-normal">
          <Link
            to={`/produto/${product.slug}`}
            className="text-ink no-underline after:absolute after:inset-0 after:content-[''] hover:underline"
          >
            {product.name}
          </Link>
        </Heading>
        {sizes.length > 0 && <p className="text-sm text-muted">Tamanhos {sizes.join(' · ')}</p>}
        <div className="mt-auto pt-2">
          <Price variant={cheapest} from={varies} />
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products, headingLevel }: { products: Product[]; headingLevel?: 2 | 3 }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <li key={p.id}>
          <ProductCard product={p} headingLevel={headingLevel} />
        </li>
      ))}
    </ul>
  )
}
