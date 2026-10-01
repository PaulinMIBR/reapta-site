import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

/**
 * Pergunta/resposta que abre e fecha (FAQ). Usa <details>/<summary> nativo:
 * funciona com teclado (Enter/Espaço) e leitor de tela sem JavaScript extra.
 */
export function AccordionItem({ title, children, defaultOpen }: { title: ReactNode; children: ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-line last:border-b-0">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-left font-semibold hover:text-brand-ink [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div className="pb-5 text-muted">{children}</div>
    </details>
  )
}
