import { AlertTriangle, CheckCircle2, Info, Loader2, XCircle, type LucideIcon } from 'lucide-react'

/** Mensagens do sistema (Design System, item 6): sempre ícone + texto + cor. */
export type Tone = 'success' | 'error' | 'warning' | 'info' | 'loading'

export const tones: Record<Tone, { icon: LucideIcon; box: string; iconClass: string; label: string }> = {
  success: { icon: CheckCircle2, box: 'bg-success-soft', iconClass: 'text-success', label: 'Sucesso' },
  error: { icon: XCircle, box: 'bg-danger-soft ring-1 ring-danger/40', iconClass: 'text-danger', label: 'Erro' },
  warning: { icon: AlertTriangle, box: 'bg-warning-soft', iconClass: 'text-warning', label: 'Atenção' },
  info: { icon: Info, box: 'bg-canvas', iconClass: 'text-ink', label: 'Informação' },
  loading: { icon: Loader2, box: 'bg-canvas', iconClass: 'text-ink animate-spin', label: 'Carregando' },
}
