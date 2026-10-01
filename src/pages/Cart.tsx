import { Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { Alert, EmptyState } from '../components/ui/Feedback'
import { SafeImage } from '../components/ui/SafeImage'
import { MAX_QTD } from '../context/cart'
import { useStore } from '../context/StoreContext'
import { commerce } from '../data/company'
import { formatPrice, plural } from '../lib/format'
import { formatCep, quoteShipping, ShippingError, type ShippingQuote } from '../lib/shipping'
import { useTitle } from '../lib/useTitle'

export default function Cart() {
  useTitle('Meu carrinho')
  const { lines, count, subtotal, dispatch, notify } = useStore()
  const [cep, setCep] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')
  const [error, setError] = useState('')
  const [quote, setQuote] = useState<ShippingQuote | null>(null)

  const falta = commerce.freteGratisAcima - subtotal
  const encomenda = Math.max(0, ...lines.map((l) => (l.product.flags.sobEncomenda ? (l.product.flags.prazoEncomenda ?? 15) : 0)))

  const calc = async (e: FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setError('')
    try {
      setQuote(await quoteShipping(cep, subtotal, encomenda))
      setStatus('idle')
    } catch (err) {
      setQuote(null)
      setError(err instanceof ShippingError ? err.message : 'Não foi possível calcular o frete. Tente novamente.')
      setStatus('error')
    }
  }

  if (!lines.length) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBag}
          level={1}
          title="Seu carrinho está vazio"
          actions={<ButtonLink to="/produtos">Ver produtos</ButtonLink>}
        >
          Escolha um produto e toque em “Adicionar ao carrinho”.
        </EmptyState>
      </div>
    )
  }

  const frete = quote ? (subtotal >= commerce.freteGratisAcima ? 0 : quote.valor) : null

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Carrinho' }]} />
      <h1 className="mt-2">Meu carrinho</h1>
      <p className="mt-1 text-muted">{plural(count, 'item', 'itens')}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <ul className="space-y-3">
          {lines.map(({ item, product, variant, total }) => {
            const key = { productId: item.productId, variantId: item.variantId }
            return (
              <li key={item.productId + item.variantId} className="card flex gap-4 p-4">
                <SafeImage
                  src={product.imagens[0]?.src}
                  small={product.imagens[0]?.srcPequena}
                  sizes="128px"
                  alt=""
                  width={112}
                  height={112}
                  className="size-24 shrink-0 rounded-[var(--radius-control)] bg-surface object-contain p-1 sm:size-28"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Link to={`/produto/${product.slug}`} className="font-semibold text-ink">
                    {product.name}
                  </Link>
                  {variant.opcoes.length > 0 && <p className="text-sm text-muted">{variant.opcoes.join(' · ')}</p>}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="group"
                      aria-label={`Quantidade de ${product.name}`}
                      className="flex items-center rounded-[var(--radius-control)] border border-line-strong"
                    >
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'set', ...key, quantidade: item.quantidade - 1 })}
                        className="grid size-11 place-items-center"
                        aria-label="Diminuir quantidade"
                      >
                        <Minus aria-hidden className="size-4" />
                      </button>
                      <output aria-live="polite" className="w-8 text-center font-semibold">
                        {item.quantidade}
                      </output>
                      <button
                        type="button"
                        disabled={item.quantidade >= MAX_QTD}
                        onClick={() => dispatch({ type: 'set', ...key, quantidade: item.quantidade + 1 })}
                        className="grid size-11 place-items-center disabled:opacity-40"
                        aria-label="Aumentar quantidade"
                      >
                        <Plus aria-hidden className="size-4" />
                      </button>
                    </div>
                    <p className="text-lg font-semibold">{formatPrice(total)}</p>
                  </div>
                  <Button
                    variant="quiet"
                    className="self-start text-sm"
                    icon={<Trash2 aria-hidden className="size-4" />}
                    onClick={() => {
                      const quantidade = item.quantidade
                      dispatch({ type: 'remove', ...key })
                      // Desfazer em vez de pedir confirmação: um toque a menos e o erro tem volta.
                      notify({
                        tone: 'info',
                        message: `${product.name} foi removido do carrinho.`,
                        action: { label: 'Desfazer', onClick: () => dispatch({ type: 'add', ...key, quantidade }) },
                      })
                    }}
                  >
                    Remover
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>

        <aside aria-labelledby="resumo" className="card h-fit space-y-5 p-5 lg:sticky lg:top-44">
          <h2 id="resumo" className="text-xl">
            Resumo
          </h2>

          {falta > 0 ? (
            <Alert tone="info">Faltam {formatPrice(falta)} para ganhar frete grátis.</Alert>
          ) : (
            <Alert tone="success">Você ganhou frete grátis!</Alert>
          )}

          <form onSubmit={calc} className="space-y-2">
            <label htmlFor="cep" className="block font-medium">
              Calcular frete
            </label>
            <div className="flex gap-2">
              <input
                id="cep"
                inputMode="numeric"
                autoComplete="postal-code"
                placeholder="00000-000"
                value={cep}
                onChange={(e) => setCep(formatCep(e.target.value))}
                aria-invalid={status === 'error' || undefined}
                aria-describedby={error ? 'cep-erro' : undefined}
                className="min-h-12 w-full rounded-[var(--radius-control)] border border-line-strong px-4"
              />
              <Button type="submit" variant="dark" loading={status === 'loading'} icon={<Truck aria-hidden className="size-5" />}>
                Calcular
              </Button>
            </div>
            <div aria-live="polite">
              {status === 'loading' && <Alert tone="loading">Calculando o frete…</Alert>}
              {error && (
                <div id="cep-erro">
                  <Alert tone="error">{error}</Alert>
                </div>
              )}
              {quote && status === 'idle' && (
                <p className="text-sm text-muted">
                  {quote.endereco.cidade}/{quote.endereco.uf}: {frete === 0 ? 'frete grátis' : formatPrice(frete!)}. Prazo: {quote.prazo}.
                </p>
              )}
            </div>
          </form>

          <dl className="space-y-2 border-t border-line pt-4">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Frete</dt>
              <dd>{frete === null ? 'informe o CEP' : frete === 0 ? 'Grátis' : formatPrice(frete)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-xl font-semibold">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal + (frete ?? 0))}</dd>
            </div>
          </dl>

          <div className="grid gap-2">
            <ButtonLink to="/checkout">Finalizar compra</ButtonLink>
            <ButtonLink to="/produtos" variant="secondary">
              Continuar comprando
            </ButtonLink>
          </div>
        </aside>
      </div>
    </div>
  )
}
