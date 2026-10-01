import { Info } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Product, SectionKey } from '../../types'

const LABELS: Record<SectionKey, string> = {
  indicacao: 'Para quem é indicado',
  caracteristicas: 'Características',
  tamanhos: 'Tamanhos',
  medidas: 'Medidas',
  material: 'Material',
  uso: 'Como usar',
  cuidados: 'Cuidados e limpeza',
  observacao: 'Observações',
}

const KEY_VALUE = /^([^:=]{1,40})\s*[:=]\s*(.+)$/

/** Linhas "P: ajusta até 135 cm" viram tabela; o resto vira lista. */
function SectionBody({ lines, table }: { lines: string[]; table?: { caption: string; head: [string, string] } }) {
  const pairs = lines.map((l) => l.match(KEY_VALUE))
  if (table && pairs.length > 1 && pairs.every(Boolean)) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full max-w-lg border-collapse text-left">
          <caption className="sr-only">{table.caption}</caption>
          <thead>
            <tr className="border-b-2 border-ink">
              <th scope="col" className="py-2 pr-4 font-semibold">
                {table.head[0]}
              </th>
              <th scope="col" className="py-2 font-semibold">
                {table.head[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {pairs.map((m, i) => (
              <tr key={i} className="border-b border-line">
                <th scope="row" className="py-3 pr-4 font-semibold">
                  {m![1].trim()}
                </th>
                <td className="py-3">{m![2].replace(/\.$/, '')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }
  if (lines.length === 1) return <p>{lines[0]}</p>
  return (
    <ul className="space-y-1.5">
      {lines.map((l) => (
        <li key={l} className="flex gap-2">
          <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
          <span>{l}</span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Informações do produto (Histórias 1.3, 3.5 e 3.6). Mostra só o que a loja informa.
 * Quando falta "indicação" ou "medidas", avisa em vez de esconder (edge case 6).
 */
export function ProductInfo({ product }: { product: Product }) {
  const s = product.sections
  const order: SectionKey[] = ['indicacao', 'tamanhos', 'medidas', 'caracteristicas', 'material', 'uso', 'cuidados', 'observacao']
  const missing = [!s.indicacao && 'para quem é indicado', !s.medidas && !s.tamanhos && 'as medidas'].filter(Boolean)

  return (
    <div className="space-y-8">
      {order
        .filter((k) => s[k]?.length)
        .map((k) => (
          <section
            key={k}
            aria-labelledby={`sec-${k}`}
            className={
              k === 'indicacao'
                ? 'rounded-[var(--radius-card)] bg-brand-soft p-6'
                : k === 'tamanhos' || k === 'medidas'
                  ? 'rounded-[var(--radius-card)] bg-canvas p-6'
                  : ''
            }
          >
            <h3 id={`sec-${k}`} className="mb-3 text-xl font-bold">
              {LABELS[k]}
            </h3>
            {k === 'tamanhos' && (
              <p className="mb-3 text-sm">
                Não sabe a medida? <Link to="/ajuda/como-medir">Veja como medir</Link>.
              </p>
            )}
            <SectionBody
              lines={s[k]!}
              table={
                k === 'tamanhos'
                  ? { caption: `Tabela de tamanhos — ${product.name}`, head: ['Tamanho', 'Medida'] }
                  : k === 'medidas'
                    ? { caption: `Medidas — ${product.name}`, head: ['Parte', 'Medida'] }
                    : undefined
              }
            />
          </section>
        ))}
      {missing.length > 0 && (
        <p className="flex gap-2 rounded-[var(--radius-card)] border-2 border-dashed border-line p-5 text-muted">
          <Info aria-hidden className="mt-0.5 size-5 shrink-0" />
          <span>A Reapta ainda não publicou {missing.join(' e ')} deste produto. Pergunte à equipe antes de comprar.</span>
        </p>
      )}
    </div>
  )
}
