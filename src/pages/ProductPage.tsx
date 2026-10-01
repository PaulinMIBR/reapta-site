import { Check, Clock, MessageCircle, PackageCheck, Plus, SearchX, ShieldCheck, ShoppingBag, Star } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Gallery } from '../components/product/Gallery'
import { DiscountBadge, Price } from '../components/product/Price'
import { ProductGrid } from '../components/product/ProductCard'
import { ProductInfo } from '../components/product/ProductInfo'
import { VariantPicker } from '../components/product/VariantPicker'
import { findVariant, optionGroups } from '../lib/variants'
import { AccordionItem } from '../components/ui/Accordion'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink, ExternalButton } from '../components/ui/Button'
import { Alert, EmptyState } from '../components/ui/Feedback'
import { getCategory, getProduct, products } from '../data/catalog'
import { commerce } from '../data/company'
import { reviewsFor } from '../data/reviews'
import { MAX_COMPARE, useStore } from '../context/StoreContext'
import { useTitle } from '../lib/useTitle'
import { productQuestion, whatsappLink } from '../lib/whatsapp'

export default function ProductPage() {
  const { slug = '' } = useParams()
  const product = getProduct(slug)
  useTitle(product?.name ?? 'Produto não encontrado')

  if (!product) {
    return (
      <div className="container-page py-12">
        <EmptyState icon={SearchX} title="Produto não encontrado" actions={<ButtonLink to="/produtos">Ver todos os produtos</ButtonLink>}>
          Este produto saiu do catálogo ou o link mudou.
        </EmptyState>
      </div>
    )
  }
  // key: reinicia o estado (variante, quantidade) ao navegar entre produtos
  return <ProductView key={product.id} slug={slug} />
}

function ProductView({ slug }: { slug: string }) {
  const product = getProduct(slug)!
  const { dispatch, notify, compare, toggleCompare } = useStore()
  const groups = optionGroups(product)
  // Com uma só variante, ela já vem escolhida.
  const [chosen, setChosen] = useState<string[]>(product.variants.length === 1 ? product.variants[0].opcoes : [])
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')

  const variant = findVariant(product, chosen) ?? (product.variants.length === 1 ? product.variants[0] : undefined)
  const display = variant ?? product.variants.reduce((a, b) => (b.preco < a.preco ? b : a))
  const category = getCategory(product.categorias[0])
  const reviews = reviewsFor(product.slug)
  const related = products.filter((p) => p.id !== product.id && p.categorias.some((c) => product.categorias.includes(c))).slice(0, 4)
  const comparing = compare.includes(product.id)
  const lowStock = variant?.estoque != null && variant.estoque > 0 && variant.estoque <= commerce.limiteEstoqueBaixo

  const addToCart = () => {
    if (!variant) {
      setError(`Escolha ${groups.map((g) => g.label.toLowerCase()).join(' e ')} antes de adicionar.`)
      return
    }
    setError('')
    setAdding(true)
    window.setTimeout(() => {
      dispatch({ type: 'add', productId: product.id, variantId: variant.id, quantidade: 1 })
      setAdding(false)
      notify({ tone: 'success', message: 'Produto adicionado ao carrinho!', action: { label: 'Ver carrinho', to: '/carrinho' } })
    }, 350)
  }

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs
        items={[
          { label: 'Início', to: '/' },
          ...(category ? [{ label: category.name, to: `/categoria/${category.slug}` }] : [{ label: 'Produtos', to: '/produtos' }]),
          { label: product.name },
        ]}
      />

      <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <Gallery images={product.imagens} name={product.name} />

        <div>
          <div className="flex flex-wrap gap-2">
            <DiscountBadge variant={display} />
            {product.flags.entregaImediata && (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
                <PackageCheck aria-hidden className="size-4" /> Pronta entrega
              </span>
            )}
          </div>
          <h1 className="mt-3 text-[length:var(--text-page)] font-extrabold tracking-[-0.035em]">{product.name}</h1>
          {product.codigo && <p className="mt-1 text-sm text-muted">Código {product.codigo}</p>}

          <div className="mt-5">
            <Price variant={display} from={!variant && product.variants.some((v) => v.preco !== display.preco)} size="lg" />
            <p className="mt-1 text-sm text-muted">Pix, boleto ou cartão de crédito</p>
          </div>

          {product.intro[0] && <p className="mt-5 text-lg">{product.intro[0]}</p>}

          <div className="mt-6">
            <VariantPicker product={product} chosen={chosen} onChange={(next) => (setChosen(next), setError(''))} />
          </div>

          <div className="mt-5 space-y-3">
            {product.flags.sobEncomenda && (
              <Alert tone="warning" title="Feito sob encomenda">
                {product.flags.prazoEncomenda ? `Prazo de produção de ${product.flags.prazoEncomenda} dias, mais o tempo de entrega.` : 'O prazo de produção é informado pela equipe.'}
              </Alert>
            )}
            {lowStock && <Alert tone="warning">Este produto está com estoque limitado: restam {variant!.estoque} unidades.</Alert>}
            {variant && !variant.disponivel && <Alert tone="error">Esta opção está esgotada. Escolha outra ou fale com a equipe.</Alert>}
            {error && <Alert tone="error">{error}</Alert>}
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Button
              onClick={addToCart}
              loading={adding}
              loadingText="Adicionando…"
              disabled={variant ? !variant.disponivel : false}
              icon={<ShoppingBag aria-hidden className="size-5" />}
              className="sm:col-span-2"
            >
              Adicionar ao carrinho
            </Button>
            <ExternalButton href={productQuestion(product.name, variant?.opcoes)} variant="secondary" icon={<MessageCircle aria-hidden className="size-5" />}>
              Tirar dúvida no WhatsApp
            </ExternalButton>
            <Button
              variant="secondary"
              aria-pressed={comparing}
              onClick={() => {
                if (!toggleCompare(product.id)) notify({ tone: 'warning', message: `Você pode comparar até ${MAX_COMPARE} produtos.`, action: { label: 'Ver comparação', to: '/comparar' } })
              }}
              icon={comparing ? <Check aria-hidden className="size-5" /> : <Plus aria-hidden className="size-5" />}
            >
              {comparing ? 'Na comparação' : 'Comparar'}
            </Button>
          </div>

          <ul className="mt-6 space-y-2 border-t border-line pt-5 text-muted">
            <li className="flex gap-2">
              <Clock aria-hidden className="mt-0.5 size-5 shrink-0" /> Entrega em {commerce.prazoEntrega}
            </li>
            <li className="flex gap-2">
              <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0" /> {commerce.prazoArrependimento} dias para desistir da compra
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="detalhes">
          <h2 id="detalhes" className="section-title mb-8">
            Detalhes do produto
          </h2>
          {product.intro.length > 1 && (
            <div className="prose-reapta mb-8 max-w-prose text-lg">
              {product.intro.slice(1).map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          )}
          <ProductInfo product={product} />
        </section>

        <div className="space-y-12">
          {product.faq.length > 0 && (
            <section aria-labelledby="perguntas">
              <h2 id="perguntas" className="mb-2">
                Perguntas sobre este produto
              </h2>
              <div className="rounded-[var(--radius-card)] bg-canvas px-5">
                {product.faq.map((f) => (
                  <AccordionItem key={f.pergunta} title={f.pergunta}>
                    {f.resposta}
                  </AccordionItem>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="avaliacoes">
            <h2 id="avaliacoes" className="mb-4">
              Avaliações
            </h2>
            {reviews.length ? (
              <ul className="space-y-4">
                {reviews.map((r) => (
                  <li key={r.autor + r.data} className="card p-5">
                    <p className="flex items-center gap-1" aria-label={`Nota ${r.nota} de 5`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} aria-hidden className={`size-5 ${i < r.nota ? 'fill-brand text-brand' : 'text-line-strong'}`} />
                      ))}
                    </p>
                    <p className="mt-2">{r.texto}</p>
                    <p className="mt-2 text-sm text-muted">{r.autor}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-[var(--radius-card)] bg-canvas p-6">
                <p className="font-semibold">Ainda não há avaliações publicadas.</p>
                <p className="mt-1 text-muted">Já usa este produto? Conte para a Reapta como foi.</p>
                <a
                  href={whatsappLink(`Olá, Reapta! Quero avaliar o produto "${product.name}". `)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-11 items-center font-semibold"
                >
                  Enviar avaliação pelo WhatsApp<span className="sr-only"> (abre em nova aba)</span>
                </a>
              </div>
            )}
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-16">
          <h2 id="relacionados" className="section-title mb-8">
            Você também pode precisar
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}
