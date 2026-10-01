import { useEffect } from 'react'

/** Destinos dos atalhos no padrão eMAG (Modelo de Acessibilidade em Governo Eletrônico). */
const TARGETS = [
  { key: '1', label: 'Ir para o conteúdo', find: () => document.getElementById('conteudo') },
  {
    key: '2',
    label: 'Ir para o menu',
    // computador: primeiro link do menu; celular: botão que abre o menu
    find: () => {
      const desktop = document.querySelector<HTMLElement>('#menu-principal a')
      return desktop?.offsetParent ? desktop : document.getElementById('menu-botao')
    },
  },
  { key: '3', label: 'Ir para a busca', find: () => document.getElementById('busca') },
  { key: '4', label: 'Ir para o rodapé', find: () => document.getElementById('rodape') },
]

function jump(key: string) {
  const el = TARGETS.find((t) => t.key === key)?.find()
  if (!el) return false
  el.focus()
  el.scrollIntoView({ block: 'start' })
  return true
}

const isTyping = (el: Element | null) =>
  el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement

/**
 * Links de pular (aparecem ao apertar Tab) + atalhos de teclado:
 * Alt+1 conteúdo, Alt+2 menu, Alt+3 busca, Alt+4 rodapé, e "/" vai para a busca.
 */
export function SkipLinks() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // e.code ("Digit1") funciona também no Mac, onde Option+1 digita "¡"
      const digit = /^Digit([1-4])$/.exec(e.code)?.[1]
      if (e.altKey && !e.ctrlKey && !e.metaKey && digit) {
        if (jump(digit)) e.preventDefault()
      } else if (e.key === '/' && !e.altKey && !e.ctrlKey && !e.metaKey && !isTyping(document.activeElement)) {
        if (jump('3')) e.preventDefault()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <nav
      aria-label="Atalhos de acessibilidade"
      className="sr-only focus-within:not-sr-only focus-within:fixed focus-within:top-2 focus-within:left-2 focus-within:z-[60]"
    >
      <ul className="flex flex-wrap gap-2 rounded-2xl bg-ink p-2 shadow-[var(--shadow-lift)]">
        {TARGETS.map((t) => (
          <li key={t.key}>
            <a
              href={`#${t.key}`}
              onClick={(e) => {
                e.preventDefault()
                jump(t.key)
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold text-white no-underline focus:bg-brand focus:text-ink"
            >
              {t.label} <kbd className="rounded bg-white/15 px-1.5 text-sm">Alt+{t.key}</kbd>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
