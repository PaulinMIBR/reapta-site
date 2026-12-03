import { Barcode, CheckCircle2, CreditCard, QrCode, ShoppingBag, TicketPercent, X } from 'lucide-react'
import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { Alert, EmptyState } from '../components/ui/Feedback'
import { TextField } from '../components/ui/Field'
import { useServices } from '../context/ServicesContext'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/format'
import { STATUS_LABEL } from '../lib/orders'
import { COUPONS, computeTotals, validateCoupon, type Coupon } from '../lib/pricing'
import { formatCep } from '../lib/shipping'
import { useTitle } from '../lib/useTitle'
import type { Order, PaymentMethod } from '../types'

/**
 * Checkout SIMULADO (escopo front-end da documentação): dados -> entrega ->
 * pagamento -> cupom -> confirmação. O pedido é gravado no banco simulado
 * (src/lib/db.ts) pelo serviço de pedidos (src/lib/orders.ts) e pode ser
 * cancelado em "Meus pedidos". Nenhum pagamento é processado.
 */
const PAYMENTS = [
  { id: 'pix', label: 'Pix', icon: QrCode, hint: 'Aprovação na hora' },
  { id: 'cartao', label: 'Cartão de crédito', icon: CreditCard, hint: 'Parcelamento conforme a plataforma' },
  { id: 'boleto', label: 'Boleto', icon: Barcode, hint: 'Compensa em até 3 dias úteis' },
]

type Errors = Partial<Record<'nome' | 'email' | 'telefone' | 'cep' | 'numero', string>>

function validate(data: FormData): Errors {
  const e: Errors = {}
  if (String(data.get('nome')).trim().split(/\s+/).length < 2) e.nome = 'Digite nome e sobrenome.'
  if (!/^\S+@\S+\.\S+$/.test(String(data.get('email')))) e.email = 'Digite um e-mail válido, como nome@email.com.'
  if (String(data.get('telefone')).replace(/\D/g, '').length < 10) e.telefone = 'Digite o telefone com DDD.'
  if (String(data.get('cep')).replace(/\D/g, '').length !== 8) e.cep = 'Digite um CEP com 8 números.'
  if (!String(data.get('numero')).trim()) e.numero = 'Digite o número (ou “s/n”).'
  return e
}

export default function Checkout() {
  useTitle('Finalizar compra')
  const { lines, subtotal, dispatch } = useStore()
  const { orders } = useServices()
  const [errors, setErrors] = useState<Errors>({})
  const [cep, setCep] = useState('')
  const [sending, setSending] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [order, setOrder] = useState<Order | null>(null)
  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')

  const totals = computeTotals(subtotal, coupon)

  if (order) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={CheckCircle2}
          level={1}
          title={`Pedido ${order.id} recebido!`}
          actions={
            <>
              <ButtonLink to="/pedidos">Ver meus pedidos</ButtonLink>
              <ButtonLink to="/produtos" variant="secondary">
                Continuar navegando
              </ButtonLink>
            </>
          }
        >
          <p>
            Situação: <strong>{STATUS_LABEL[order.status]}</strong> · Total: <strong>{formatPrice(order.total)}</strong>
            {order.desconto > 0 && <> (desconto de {formatPrice(order.desconto)})</>}
          </p>
          <p className="mt-2">
            Esta é uma demonstração: nenhum pagamento foi feito. O pedido ficou salvo neste navegador e pode ser cancelado em "Meus
            pedidos".
          </p>
        </EmptyState>
      </div>
    )
  }

  if (!lines.length) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={ShoppingBag}
          level={1}
          title="Não há itens para finalizar"
          actions={<ButtonLink to="/produtos">Ver produtos</ButtonLink>}
        />
      </div>
    )
  }

  const applyCoupon = () => {
    const result = validateCoupon(couponInput, subtotal)
    if (result.ok) {
      setCoupon(result.coupon)
      setCouponError('')
      setCouponInput('')
    } else {
      setCouponError(result.error)
    }
  }

  // Enter no campo do cupom aplica o cupom em vez de enviar o pedido.
  const onCouponKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      applyCoupon()
    }
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const found = validate(data)
    setErrors(found)
    setSubmitError('')
    const first = Object.keys(found)[0]
    if (first) {
      form.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true) // botão fica desabilitado: evita pedido duplicado
    try {
      const text = (k: string) => String(data.get(k) ?? '').trim()
      const created = await orders.finalize({
        lines,
        cliente: { nome: text('nome'), email: text('email'), telefone: text('telefone') },
        entrega: { cep: text('cep'), rua: text('rua') || undefined, numero: text('numero'), complemento: text('complemento') || undefined },
        pagamento: (text('pagamento') || 'pix') as PaymentMethod,
        cupom: coupon?.code,
      })
      dispatch({ type: 'clear' })
      setOrder(created)
    } catch (err) {
      setSubmitError((err as Error).message || 'Não foi possível finalizar o pedido. Tente novamente.')
      setSending(false)
    }
  }

  const count = Object.keys(errors).length

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Carrinho', to: '/carrinho' }, { label: 'Finalizar compra' }]} />
      <h1 className="mt-2">Finalizar compra</h1>
      <div className="mt-4">
        <Alert tone="info">Demonstração do novo site: nenhum dado é enviado e nenhum pagamento é processado.</Alert>
      </div>

      <form noValidate onSubmit={submit} className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-8">
          {submitError && (
            <Alert tone="error" title="Não foi possível finalizar o pedido">
              {submitError} Seus itens continuam no carrinho.
            </Alert>
          )}
          {count > 0 && (
            <Alert tone="error" title={`Corrija ${count === 1 ? '1 campo' : `${count} campos`} para continuar`}>
              Os campos com problema estão marcados abaixo.
            </Alert>
          )}

          <fieldset className="card p-5">
            <legend className="float-left mb-4 w-full text-xl font-semibold">1. Seus dados</legend>
            <div className="clear-left space-y-4">
              <TextField name="nome" label="Nome completo" autoComplete="name" error={errors.nome} />
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField
                  name="email"
                  type="email"
                  label="E-mail"
                  autoComplete="email"
                  hint="Para enviar a confirmação."
                  error={errors.email}
                />
                <TextField
                  name="telefone"
                  type="tel"
                  label="Telefone (WhatsApp)"
                  autoComplete="tel"
                  hint="Com DDD."
                  error={errors.telefone}
                />
              </div>
            </div>
          </fieldset>

          <fieldset className="card p-5">
            <legend className="float-left mb-4 w-full text-xl font-semibold">2. Entrega</legend>
            <div className="clear-left space-y-4">
              <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                <TextField
                  name="cep"
                  label="CEP"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  value={cep}
                  onChange={(e) => setCep(formatCep(e.target.value))}
                  error={errors.cep}
                />
                <TextField name="rua" label="Rua / avenida" autoComplete="address-line1" optional />
              </div>
              <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
                <TextField name="numero" label="Número" error={errors.numero} />
                <TextField name="complemento" label="Complemento" autoComplete="address-line2" optional />
              </div>
            </div>
          </fieldset>

          <fieldset className="card p-5">
            <legend className="float-left mb-4 w-full text-xl font-semibold">3. Pagamento</legend>
            <div className="clear-left space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                {PAYMENTS.map(({ id, label, icon: Icon, hint }, i) => (
                  <label key={id} className="relative cursor-pointer">
                    <input type="radio" name="pagamento" value={id} defaultChecked={i === 0} className="peer sr-only" />
                    <span className="flex h-full flex-col gap-1 rounded-[var(--radius-control)] border-2 border-line-strong p-4 transition peer-checked:border-ink peer-checked:bg-brand-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                      <Icon aria-hidden className="size-6" />
                      <span className="font-semibold">{label}</span>
                      <span className="text-sm text-muted">{hint}</span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </fieldset>
        </div>

        <aside aria-labelledby="resumo-pedido" className="card h-fit space-y-4 p-5 lg:sticky lg:top-44">
          <h2 id="resumo-pedido" className="text-xl">
            Seu pedido
          </h2>
          <ul className="space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.item.productId + l.item.variantId} className="flex justify-between gap-3">
                <span>
                  {l.item.quantidade}× {l.product.name}
                  {l.variant.opcoes.length > 0 && <span className="text-muted"> ({l.variant.opcoes.join(', ')})</span>}
                </span>
                <span className="shrink-0 font-medium">{formatPrice(l.total)}</span>
              </li>
            ))}
          </ul>
          <div className="border-t border-line pt-4">
            {coupon ? (
              <div role="status" className="flex items-start justify-between gap-3 rounded-[var(--radius-control)] bg-brand-soft p-3">
                <p className="flex gap-2">
                  <TicketPercent aria-hidden className="mt-0.5 size-5 shrink-0" />
                  <span>
                    Cupom <strong>{coupon.code}</strong> aplicado: {coupon.descricao}.
                  </span>
                </p>
                <Button type="button" variant="quiet" onClick={() => setCoupon(null)} icon={<X aria-hidden className="size-5" />}>
                  Remover cupom
                </Button>
              </div>
            ) : (
              <div className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextField
                    name="cupom"
                    label="Cupom de desconto"
                    optional
                    autoComplete="off"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    onKeyDown={onCouponKey}
                    error={couponError}
                    hint={`Demonstração: ${COUPONS.map((c) => c.code).join(', ')}`}
                  />
                </div>
                <Button type="button" variant="secondary" onClick={applyCoupon}>
                  Aplicar
                </Button>
              </div>
            )}
          </div>
          <dl className="space-y-2 border-t border-line pt-4">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(totals.subtotal)}</dd>
            </div>
            {totals.desconto > 0 && (
              <div className="flex justify-between text-success">
                <dt>Desconto</dt>
                <dd>− {formatPrice(totals.desconto)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>Frete</dt>
              <dd>{totals.frete === 0 ? 'Grátis' : formatPrice(totals.frete)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-xl font-semibold">
              <dt>Total</dt>
              <dd>{formatPrice(totals.total)}</dd>
            </div>
          </dl>
          <Button type="submit" loading={sending} loadingText="Processando…" className="w-full">
            Confirmar pedido
          </Button>
        </aside>
      </form>
    </div>
  )
}
