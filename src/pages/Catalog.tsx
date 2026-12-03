import { MessageCircleQuestion, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import { openAssistant } from '../components/assistant/events'
import { ProductGrid } from '../components/product/ProductCard'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ExternalButton } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Feedback'
import { categories, categoryInfo, getCategory, minPrice, products, sideOf, sizesOf } from '../data/catalog'
import { plural } from '../lib/format'
import { didYouMean, search } from '../lib/search'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'
import type { Product } from '../types'

const PRICE_RANGES = [
  { id: 'ate-100', label: 'Até R$ 100', test: (v: number) => v <= 100 },
  { id: '100-250', label: 'R$ 100 a R$ 250', test: (v: number) => v > 100 && v <= 250 },
  { id: '250-500', label: 'R$ 250 a R$ 500', test: (v: number) => v > 250 && v <= 500 },
  { id: 'acima-500', label: 'Acima de R$ 500', test: (v: number) => v > 500 },
]
const SIZES = ['P', 'M', 'G', 'GG']
const SIDES = ['Direita', 'Esquerda'] as const
const SORTS = [
  { id: 'relevancia', label: 'Mais relevantes' },
  { id: 'menor-preco', label: 'Menor preço' },
  { id: 'maior-preco', label: 'Maior preço' },
  { id: 'nome', label: 'Nome (A a Z)' },
]

function Checkbox({ checked, onChange, children, count }: { checked: boolean; onChange: () => void; children: ReactNode; count: number }) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 hover:bg-canvas ${count === 0 && !checked ? 'text-muted' : ''}`}
    >
      <input type="checkbox" checked={checked} onChange={onChange} className="size-5 accent-[var(--color-brand-strong)]" />
      <span className="flex-1">{children}</span>
      <span className="text-sm text-muted">{count}</span>
    </label>
  )
}

export default function Catalog() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const q = params.get('q')?.trim() ?? ''
  const category = slug ? getCategory(slug) : undefined
  const sizes = params.getAll('tamanho')
  const sides = params.getAll('lado')
  const prices = params.getAll('preco')
  const sort = params.get('ordem') ?? 'relevancia'

  useTitle(
    category ? category.name : slug ? 'Categoria não encontrada' : q ? `Busca: ${q}` : 'Todos os produtos',
    category ? categoryInfo[category.slug]?.resumo : undefined,
  )

  // 1) base: categoria ou busca
  const base: Product[] = useMemo(() => {
    let list = q ? search(q).map((r) => r.product) : products
    if (slug) list = list.filter((p) => p.categorias.includes(slug))
    return list
  }, [q, slug])

  // 2) filtros
  const matches = (p: Product, skip?: 'tamanho' | 'lado' | 'preco') =>
    (skip === 'tamanho' || !sizes.length || sizesOf(p).some((s) => sizes.includes(s))) &&
    (skip === 'lado' || !sides.length || sideOf(p).some((s) => sides.includes(s))) &&
    (skip === 'preco' || !prices.length || PRICE_RANGES.filter((r) => prices.includes(r.id)).some((r) => r.test(minPrice(p))))

  const result = useMemo(() => {
    const list = base.filter((p) => matches(p))
    if (sort === 'menor-preco') return [...list].sort((a, b) => minPrice(a) - minPrice(b))
    if (sort === 'maior-preco') return [...list].sort((a, b) => minPrice(b) - minPrice(a))
    if (sort === 'nome') return [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, sizes.join(), sides.join(), prices.join(), sort])

  const toggle = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    const current = next.getAll(key)
    next.delete(key)
    ;(current.includes(value) ? current.filter((v) => v !== value) : [...current, value]).forEach((v) => next.append(key, v))
    setParams(next, { replace: true })
  }
  const setSort = (value: string) => {
    const next = new URLSearchParams(params)
    if (value === 'relevancia') next.delete('ordem')
    else next.set('ordem', value)
    setParams(next, { replace: true })
  }
  const clearFilters = () => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    setParams(next, { replace: true })
  }
  const activeFilters = sizes.length + sides.length + prices.length

  if (slug && !category) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={SearchX}
          level={1}
          title="Essa categoria não existe mais"
          actions={categories.slice(0, 4).map((c) => (
            <Link
              key={c.slug}
              to={`/categoria/${c.slug}`}
              className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-ink no-underline hover:border-ink"
            >
              {c.name}
            </Link>
          ))}
        >
          O link pode estar desatualizado. Veja as categorias disponíveis:
        </EmptyState>
      </div>
    )
  }

  const title = category ? category.name : q ? `Resultados para “${q}”` : 'Todos os produtos'
  const suggestion = q && !base.length ? didYouMean(q) : null
  const sizeOptions = SIZES.filter((s) => base.some((p) => sizesOf(p).includes(s)))
  const sideOptions = SIDES.filter((s) => base.some((p) => sideOf(p).includes(s)))

  const renderFilters = (prefix: string) => (
    <div className="space-y-6">
      <nav aria-labelledby={`${prefix}-categorias`}>
        <h2 id={`${prefix}-categorias`} className="mb-2 text-base">
          Categorias
        </h2>
        <ul>
          <li>
            <NavLink
              to="/produtos"
              end
              className="flex min-h-11 items-center rounded-full px-4 text-ink no-underline hover:bg-canvas aria-[current=page]:bg-ink aria-[current=page]:font-semibold aria-[current=page]:text-white"
            >
              Todos os produtos
            </NavLink>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <NavLink
                to={`/categoria/${c.slug}`}
                className="flex min-h-11 items-center rounded-full px-4 text-ink no-underline hover:bg-canvas aria-[current=page]:bg-ink aria-[current=page]:font-semibold aria-[current=page]:text-white"
              >
                {c.name}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {sizeOptions.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-base font-semibold">Tamanho</legend>
          {sizeOptions.map((s) => (
            <Checkbox
              key={s}
              checked={sizes.includes(s)}
              onChange={() => toggle('tamanho', s)}
              count={base.filter((p) => matches(p, 'tamanho') && sizesOf(p).includes(s)).length}
            >
              {s}
            </Checkbox>
          ))}
        </fieldset>
      )}

      {sideOptions.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-base font-semibold">Lado (luvas)</legend>
          {sideOptions.map((s) => (
            <Checkbox
              key={s}
              checked={sides.includes(s)}
              onChange={() => toggle('lado', s)}
              count={base.filter((p) => matches(p, 'lado') && sideOf(p).includes(s)).length}
            >
              {s}
            </Checkbox>
          ))}
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2 text-base font-semibold">Preço</legend>
        {PRICE_RANGES.map((r) => (
          <Checkbox
            key={r.id}
            checked={prices.includes(r.id)}
            onChange={() => toggle('preco', r.id)}
            count={base.filter((p) => matches(p, 'preco') && r.test(minPrice(p))).length}
          >
            {r.label}
          </Checkbox>
        ))}
      </fieldset>

      {activeFilters > 0 && (
        <Button variant="quiet" onClick={clearFilters} icon={<X aria-hidden className="size-4" />}>
          Limpar filtros ({activeFilters})
        </Button>
      )}
    </div>
  )

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs
        items={[
          { label: 'Início', to: '/' },
          ...(category || q ? [{ label: 'Produtos', to: '/produtos' }] : []),
          { label: category?.name ?? (q ? 'Busca' : 'Produtos') },
        ]}
      />
      <header
        className={`relative mt-3 mb-8 overflow-hidden rounded-[32px] px-6 py-8 sm:px-10 sm:py-12 ${category ? 'bg-brand' : 'bg-canvas'}`}
      >
        {category && <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[#ff9a40]" />}
        <h1 className="relative max-w-3xl text-[length:var(--text-section)] font-extrabold tracking-[-0.035em]">{title}</h1>
        {category && <p className="relative mt-3 max-w-2xl text-lg font-medium">{categoryInfo[category.slug]?.resumo}</p>}
      </header>

      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside aria-label="Filtros" className="hidden lg:block">
          {renderFilters('lateral')}
        </aside>

        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="font-medium">
              {plural(result.length, 'produto encontrado', 'produtos encontrados')}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor="ordem" className="text-sm text-muted">
                Ordenar por
              </label>
              <select
                id="ordem"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="min-h-11 rounded-full border-2 border-transparent bg-canvas px-4 font-semibold hover:border-line focus:border-ink"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <details className="mb-6 rounded-[var(--radius-card)] bg-canvas lg:hidden">
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4 font-semibold [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal aria-hidden className="size-5" /> Filtrar e ver categorias
              {activeFilters > 0 && <span className="ml-auto rounded-full bg-brand px-2 text-sm">{activeFilters} ativo(s)</span>}
            </summary>
            <div className="border-t border-line bg-white p-4">{renderFilters('mobile')}</div>
          </details>

          {result.length > 0 ? (
            <ProductGrid products={result} headingLevel={2} />
          ) : base.length > 0 ? (
            <EmptyState
              icon={SlidersHorizontal}
              title="Nenhum produto com esses filtros"
              actions={<Button onClick={clearFilters}>Limpar filtros</Button>}
            >
              Tire um ou mais filtros para ver mais opções.
            </EmptyState>
          ) : (
            <EmptyState
              icon={SearchX}
              title={`Não encontramos “${q}”`}
              actions={
                <>
                  <Button onClick={() => openAssistant(q)} icon={<MessageCircleQuestion aria-hidden className="size-5" />}>
                    Perguntar ao assistente
                  </Button>
                  <ExternalButton
                    variant="secondary"
                    href={whatsappLink(`Olá, Reapta! Procurei por "${q}" no site e não encontrei. Vocês têm?`)}
                  >
                    Perguntar no WhatsApp
                  </ExternalButton>
                </>
              }
            >
              {suggestion ? (
                <p>
                  Você quis dizer{' '}
                  <Link to={`/produtos?q=${encodeURIComponent(suggestion)}`} className="font-semibold">
                    {suggestion}
                  </Link>
                  ?
                </p>
              ) : (
                <p>Tente outra palavra ou escolha uma categoria. Alguns produtos são feitos sob encomenda: vale perguntar.</p>
              )}
              <ul className="mt-4 flex flex-wrap justify-center gap-2">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      to={`/categoria/${c.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm text-ink no-underline hover:border-ink"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </EmptyState>
          )}
        </div>
      </div>
    </div>
  )
}
