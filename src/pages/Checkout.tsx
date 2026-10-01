import { Barcode, CheckCircle2, CreditCard, QrCode, ShoppingBag } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { Alert, EmptyState } from '../components/ui/Feedback'
import { TextField } from '../components/ui/Field'
import { useStore } from '../context/StoreContext'
import { commerce } from '../data/company'
import { formatPrice } from '../lib/format'
import { formatCep } from '../lib/shipping'
import { useTitle } from '../lib/useTitle'

/**
 * Checkout VISUAL (escopo front-end da documentação): mostra o fluxo
 * dados -> entrega -> pagamento -> confirmação, com validação e feedback,
 * mas não envia pedido nem processa pagamento. A integração real fica com
 * a plataforma de pagamento (ver docs/03-arquitetura.md).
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
  const [errors, setErrors] = useState<Errors>({})
  const [cep, setCep] = useState('')
  const [sending, setSending] = useState(false)
  const [done, setDone] = useState(false)

  const frete = subtotal >= commerce.freteGratisAcima ? 0 : commerce.freteDemonstracao

  if (done) {
    return (
      <div className="container-page py-12">
        <EmptyState
          icon={CheckCircle2}
          level={1}
          title="Pedido recebido!"
          actions={<ButtonLink to="/produtos">Continuar navegando</ButtonLink>}
        >
          Esta é uma demonstração: nenhum pagamento foi feito. Na loja real, você receberia a confirmação por e-mail e poderia acompanhar o
          pedido.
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

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const found = validate(new FormData(e.currentTarget))
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    setSending(true) // botão fica desabilitado: evita pedido duplicado
    window.setTimeout(() => {
      dispatch({ type: 'clear' })
      setDone(true)
    }, 1200)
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
          {count > 0 && (
            <Alert tone="error" title={`Corrija ${count === 1 ? '1 campo' : `${count} campos`} para continuar`}>
              Os campos com problema estão marcados abaixo.
            </Alert>
          )}

          <fieldset className="card space-y-4 p-5">
            <legend className="px-1 text-xl font-semibold">1. Seus dados</legend>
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
              <TextField name="telefone" type="tel" label="Telefone (WhatsApp)" autoComplete="tel" error={errors.telefone} />
            </div>
          </fieldset>

          <fieldset className="card space-y-4 p-5">
            <legend className="px-1 text-xl font-semibold">2. Entrega</legend>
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
          </fieldset>

          <fieldset className="card p-5">
            <legend className="px-1 text-xl font-semibold">3. Pagamento</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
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
          <dl className="space-y-2 border-t border-line pt-4">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Frete</dt>
              <dd>{frete === 0 ? 'Grátis' : formatPrice(frete)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-xl font-semibold">
              <dt>Total</dt>
              <dd>{formatPrice(subtotal + frete)}</dd>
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
