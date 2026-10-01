import { X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { tones } from './tones'

/** Região de avisos. aria-live="polite" faz o leitor de tela anunciar sem interromper. */
export function Toaster() {
  const { toasts, dismiss } = useStore()
  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-6"
    >
      {toasts.map((t) => {
        const { icon: Icon, iconClass, label } = tones[t.tone]
        return (
          <div
            key={t.id}
            role={t.tone === 'error' ? 'alert' : undefined}
            className="pointer-events-auto flex w-full max-w-md animate-toast items-center gap-3 rounded-[var(--radius-card)] bg-white p-4 shadow-[var(--shadow-lift)]"
          >
            <Icon aria-hidden className={`size-6 shrink-0 ${iconClass}`} />
            <p className="flex-1 font-medium">
              <span className="sr-only">{label}: </span>
              {t.message}
            </p>
            {t.action &&
              ('to' in t.action ? (
                <Link
                  to={t.action.to}
                  onClick={() => dismiss(t.id)}
                  className="inline-flex min-h-11 items-center font-semibold whitespace-nowrap"
                >
                  {t.action.label}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (t.action && 'onClick' in t.action) t.action.onClick()
                    dismiss(t.id)
                  }}
                  className="inline-flex min-h-11 items-center px-2 font-semibold whitespace-nowrap text-brand-ink underline underline-offset-4"
                >
                  {t.action.label}
                </button>
              ))}
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface"
              aria-label="Fechar aviso"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
        )
      })}
    </div>
  )
}
