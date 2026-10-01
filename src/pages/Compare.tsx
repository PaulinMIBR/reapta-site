import { MessageCircle, Scale, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ButtonLink, ExternalButton } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Feedback'
import { SafeImage } from '../components/ui/SafeImage'
import { useStore } from '../context/StoreContext'
import { getCategory, minPrice, products, sizesOf } from '../data/catalog'
import { formatPrice } from '../lib/format'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'
import type { Product } from '../types'

/** Comparação lado a lado para profissionais e compradores (História 3.6, persona Carlos/Fernanda). */
const ROWS: { label: string; value: (p: Product) => string }[] = [
  { label: 'Preço', value: (p) => formatPrice(minPrice(p)) },
  { label: 'Categoria', value: (p) => getCategory(p.categorias[0])?.name ?? '—' },
  { label: 'Tamanhos', value: (p) => sizesOf(p).join(', ') || 'Único / ajustável' },
  { label: 'Opções', value: (p) => [...new Set(p.variants.flatMap((v) => v.opcoes))].join(', ') || '—' },
  { label: 'Para quem é', value: (p) => p.sections.indicacao?.join('; ') ?? 'Não informado' },
  { label: 'Medidas', value: (p) => (p.sections.tamanhos ?? p.sections.medidas)?.join('; ') ?? 'Não informado' },
  { label: 'Material', value: (p) => p.sections.material?.join('; ') ?? 'Não informado' },
  {
    label: 'Estoque',
    value: (p) => (p.flags.sobEncomenda ? 'Sob encomenda' : p.variants.some((v) => v.disponivel) ? 'Disponível' : 'Esgotado'),
  },
]

function budgetLink(list: Product[]) {
  const linhas = list.map((p) => `- ${p.name}${p.codigo ? ` (cód. ${p.codigo})` : ''} — quantidade: `)
  return whatsappLink(`Olá, Reapta! Gostaria de um orçamento para:\n${linhas.join('\n')}\n\nNome da clínica/instituição: `)
}

export default function Compare() {
  useTitle('Comparar produtos')
  const { compare, toggleCompare, clearCompare } = useStore()
  const list = compare.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => Boolean(p))

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Comparar produtos' }]} />
      <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
        <h1>Comparar produtos</h1>
        {list.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="quiet" onClick={clearCompare}>
              Limpar comparação
            </Button>
            {/* Persona Fernanda (compradora de clínica): orçamento com a lista pronta */}
            <ExternalButton href={budgetLink(list)} variant="dark" icon={<MessageCircle aria-hidden className="size-5" />}>
              Pedir orçamento no WhatsApp
            </ExternalButton>
          </div>
        )}
      </div>

      {list.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={Scale} title="Nenhum produto para comparar" actions={<ButtonLink to="/produtos">Escolher produtos</ButtonLink>}>
            Toque em “Comparar” nos produtos que quiser ver lado a lado (até 4).
          </EmptyState>
        </div>
      ) : (
        <div
          className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border border-line"
          tabIndex={0}
          role="region"
          aria-label="Tabela de comparação (role para os lados)"
        >
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <caption className="sr-only">Comparação entre {list.length} produtos</caption>
            <thead>
              <tr>
                <td className="w-40 bg-surface" />
                {list.map((p) => (
                  <th key={p.id} scope="col" className="min-w-52 border-l border-line p-4 align-top font-normal">
                    <SafeImage
                      src={p.imagens[0]?.src}
                      small={p.imagens[0]?.srcPequena}
                      sizes="128px"
                      alt=""
                      width={160}
                      height={160}
                      className="mx-auto aspect-square w-32 object-contain"
                    />
                    <Link to={`/produto/${p.slug}`} className="mt-3 block font-semibold text-ink">
                      {p.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCompare(p.id)}
                      className="mt-2 inline-flex min-h-11 items-center gap-1 text-sm text-muted underline hover:text-ink"
                    >
                      <X aria-hidden className="size-4" /> Remover<span className="sr-only"> {p.name}</span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.label} className="border-t border-line">
                  <th scope="row" className="bg-surface p-4 align-top font-semibold">
                    {row.label}
                  </th>
                  {list.map((p) => (
                    <td key={p.id} className="border-l border-line p-4 align-top">
                      {row.value(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
