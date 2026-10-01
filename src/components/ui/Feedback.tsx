import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { tones, type Tone } from './tones'

/**
 * Mensagens do sistema (Design System, item 6): sempre ícone + texto + cor.
 * Nunca comunicar estado só pela cor.
 */
export function Alert({ tone, title, children, action }: { tone: Tone; title?: string; children?: ReactNode; action?: ReactNode }) {
  const t = tones[tone]
  const Icon = t.icon
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex gap-3 rounded-2xl p-4 text-ink ${t.box}`}
    >
      <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${t.iconClass}`} />
      <div className="min-w-0 flex-1">
        <span className="sr-only">{t.label}: </span>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  )
}

/** Estado vazio: explica o que aconteceu e oferece o próximo passo (edge case 3). */
/** level=1 quando o estado vazio é a página inteira (carrinho vazio, 404): toda página precisa de um h1. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  actions,
  level = 2,
}: {
  icon: LucideIcon
  title: string
  children?: ReactNode
  actions?: ReactNode
  level?: 1 | 2
}) {
  const Heading = level === 1 ? 'h1' : 'h2'
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-card)] bg-canvas px-6 py-14 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-brand">
        <Icon aria-hidden className="size-9 text-ink" />
      </span>
      <Heading className="mt-5 text-2xl font-bold tracking-[-0.02em]">{title}</Heading>
      {children && <div className="mt-2 max-w-md text-muted">{children}</div>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  )
}

/** Esqueleto de carregamento (conexão lenta, edge case 12). */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-[var(--radius-control)] bg-line/70 ${className}`} />
}
