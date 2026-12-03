import { PackageOpen, XCircle } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink } from '../components/ui/Button'
import { Alert, EmptyState, Skeleton } from '../components/ui/Feedback'
import { SelectField } from '../components/ui/Field'
import { useServices } from '../context/ServicesContext'
import { useStore } from '../context/StoreContext'
import { formatPrice } from '../lib/format'
import { canCancel, STATUS_LABEL } from '../lib/orders'
import { useTitle } from '../lib/useTitle'
import type { Order } from '../types'

const MOTIVOS = ['Comprei o tamanho errado', 'Escolhi o produto errado', 'Encontrei outra opção', 'Desisti da compra', 'Outro motivo']

const PAGAMENTO = { pix: 'Pix', cartao: 'Cartão de crédito', boleto: 'Boleto' } as const

const statusTone: Record<Order['status'], string> = {
  confirmado: 'bg-success-soft text-ink',
  'aguardando-pagamento': 'bg-brand-soft text-ink',
  enviado: 'bg-canvas text-ink',
  cancelado: 'bg-line text-ink',
}

const date = (iso: string) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

/**
 * Meus pedidos: lista os pedidos gravados no banco simulado e permite
 * CANCELAR A VENDA enquanto o pedido não foi enviado.
 */
export default function Orders() {
  useTitle('Meus pedidos')
  const { orders } = useServices()
  const { notify } = useStore()
  const [list, setList] = useState<Order[] | null>(null)
  const [loadError, setLoadError] = useState('')
  const [cancelling, setCancelling] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [cancelError, setCancelError] = useState('')

  useEffect(() => {
    let alive = true
    orders
      .list()
      .then((l) => alive && setList(l))
      .catch(() => alive && setLoadError('Não foi possível carregar os pedidos. Recarregue a página.'))
    return () => {
      alive = false
    }
  }, [orders])

  const confirmCancel = async (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault()
    const motivo = String(new FormData(e.currentTarget).get('motivo'))
    setBusy(true)
    setCancelError('')
    try {
      const updated = await orders.cancel(id, motivo)
      setList((l) => l?.map((o) => (o.id === id ? updated : o)) ?? null)
      setCancelling(null)
      notify({ tone: 'success', message: `Pedido ${id} cancelado. Nenhum valor será cobrado.` })
    } catch (err) {
      setCancelError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Meus pedidos' }]} />
      <h1 className="mt-2">Meus pedidos</h1>
      <p className="mt-2 max-w-2xl text-muted">Demonstração: os pedidos ficam salvos só neste navegador.</p>

      <div className="mt-6 space-y-4">
        {loadError && <Alert tone="error">{loadError}</Alert>}
        {!list && !loadError && (
          <div role="status" aria-label="Carregando pedidos" className="space-y-4">
            <Skeleton className="h-40" />
            <Skeleton className="h-40" />
          </div>
        )}
        {list?.length === 0 && (
          <EmptyState
            icon={PackageOpen}
            title="Você ainda não fez pedidos"
            actions={<ButtonLink to="/produtos">Ver produtos</ButtonLink>}
          />
        )}
        {list?.map((o) => (
          <article key={o.id} aria-labelledby={`pedido-${o.id}`} className="card space-y-4 p-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id={`pedido-${o.id}`} className="text-xl">
                  Pedido {o.id}
                </h2>
                <p className="text-sm text-muted">
                  {date(o.criadoEm)} · {PAGAMENTO[o.pagamento]}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusTone[o.status]}`}>{STATUS_LABEL[o.status]}</span>
            </header>

            <ul className="space-y-1 text-sm">
              {o.itens.map((i) => (
                <li key={i.productId + i.variantId} className="flex justify-between gap-3">
                  <span>
                    {i.quantidade}× {i.nome}
                    {i.opcoes.length > 0 && <span className="text-muted"> ({i.opcoes.join(', ')})</span>}
                  </span>
                  <span className="shrink-0">{formatPrice(i.total)}</span>
                </li>
              ))}
            </ul>

            <dl className="grid gap-1 border-t border-line pt-3 text-sm sm:max-w-xs">
              {o.desconto > 0 && (
                <div className="flex justify-between">
                  <dt>Desconto{o.cupom && ` (${o.cupom})`}</dt>
                  <dd>− {formatPrice(o.desconto)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>Frete</dt>
                <dd>{o.frete === 0 ? 'Grátis' : formatPrice(o.frete)}</dd>
              </div>
              <div className="flex justify-between text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(o.total)}</dd>
              </div>
            </dl>

            {o.status === 'cancelado' && (
              <p className="text-sm text-muted">
                Cancelado em {date(o.canceladoEm!)}
                {o.motivoCancelamento && <> · Motivo: {o.motivoCancelamento}</>}
              </p>
            )}

            {canCancel(o) && cancelling !== o.id && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setCancelling(o.id)}
                icon={<XCircle aria-hidden className="size-5" />}
              >
                Cancelar pedido
              </Button>
            )}

            {cancelling === o.id && (
              <form onSubmit={(e) => confirmCancel(e, o.id)} className="space-y-3 rounded-[var(--radius-control)] bg-canvas p-4">
                <p className="font-semibold">Cancelar o pedido {o.id}?</p>
                <SelectField name="motivo" label="Motivo do cancelamento" defaultValue={MOTIVOS[0]}>
                  {MOTIVOS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </SelectField>
                {cancelError && <Alert tone="error">{cancelError}</Alert>}
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" variant="dark" loading={busy} loadingText="Cancelando…">
                    Confirmar cancelamento
                  </Button>
                  <Button type="button" variant="quiet" onClick={() => setCancelling(null)}>
                    Manter pedido
                  </Button>
                </div>
              </form>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
