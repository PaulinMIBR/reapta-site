import { Accessibility, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { DEFAULT_PREFS, type A11yPrefs, type Contrast, type FontSize } from '../../context/preferences'
import { useStore } from '../../context/StoreContext'

const FONT_OPTIONS: { value: FontSize; label: string; sample: string }[] = [
  { value: 'normal', label: 'Normal', sample: 'text-base' },
  { value: 'grande', label: 'Grande', sample: 'text-lg' },
  { value: 'maior', label: 'Maior', sample: 'text-xl' },
]

const CONTRAST_OPTIONS: { value: Contrast; label: string; swatch: string }[] = [
  { value: 'normal', label: 'Padrão', swatch: 'bg-[#ff7a00] text-[#1f1f1f]' },
  { value: 'alto', label: 'Alto contraste', swatch: 'bg-white text-black ring-2 ring-black' },
  { value: 'amarelo', label: 'Amarelo no preto', swatch: 'bg-black text-[#ffff00]' },
]

const TOGGLES: {
  key: keyof Pick<A11yPrefs, 'leituraFacil' | 'espacamento' | 'destacarLinks' | 'pausarAnimacoes'>
  label: string
  hint: string
}[] = [
  { key: 'leituraFacil', label: 'Fonte de leitura fácil', hint: 'Letras mais diferentes entre si, para baixa visão e dislexia.' },
  { key: 'espacamento', label: 'Mais espaço no texto', hint: 'Afasta letras, palavras e linhas.' },
  { key: 'destacarLinks', label: 'Destacar links', hint: 'Links ficam com fundo amarelo.' },
  { key: 'pausarAnimacoes', label: 'Pausar animações', hint: 'Para movimentos e a frase que troca no topo.' },
]

/** Grupo de opções em botões grandes (rádios nativos: setas do teclado funcionam). */
function Choice<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: T
  options: { value: T; label: string; render: ReactNode }[]
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 font-bold">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="peer sr-only"
            />
            <span className="flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-line p-2 text-center text-sm font-semibold transition peer-checked:border-ink peer-checked:bg-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink hover:border-line-strong">
              {o.render}
              {o.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Interruptor liga/desliga com role="switch" (leitor de tela anuncia "ligado/desligado"). */
function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: () => void; label: string; hint: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="flex min-h-16 w-full items-center gap-4 rounded-2xl px-3 py-2 text-left transition hover:bg-canvas"
    >
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
      <span
        aria-hidden
        className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition ${checked ? 'border-ink bg-ink' : 'border-line-strong bg-white'}`}
      >
        <span className={`absolute top-1 size-5 rounded-full transition-all ${checked ? 'left-7 bg-white' : 'left-1 bg-line-strong'}`} />
      </span>
      <span className="sr-only">{checked ? 'ligado' : 'desligado'}</span>
    </button>
  )
}

/**
 * Painel de Acessibilidade: junta todos os ajustes de leitura num lugar só.
 * As escolhas valem na hora e ficam salvas neste navegador.
 */
export function AccessibilityPanel({ buttonClass }: { buttonClass: string }) {
  const { prefs, setPrefs } = useStore()
  const dialog = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()
  useEffect(() => dialog.current?.close(), [pathname])

  const set = <K extends keyof A11yPrefs>(key: K, value: A11yPrefs[K]) => setPrefs({ ...prefs, [key]: value })
  const changed = (Object.keys(DEFAULT_PREFS) as (keyof A11yPrefs)[]).filter((k) => prefs[k] !== DEFAULT_PREFS[k]).length

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" className={buttonClass}>
        <Accessibility aria-hidden className="size-5" />
        <span className="max-sm:sr-only">Acessibilidade</span>
        {changed > 0 && (
          <span className="grid min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-bold text-ink">
            {changed}
            <span className="sr-only">{changed === 1 ? ' ajuste ativo' : ' ajustes ativos'}</span>
          </span>
        )}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="painel-a11y-titulo"
        className="m-0 ml-auto h-dvh max-h-none w-[min(26rem,100vw)] max-w-none overflow-y-auto bg-white p-0 text-ink backdrop:bg-ink/40 open:animate-sheet"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-white p-4">
          <h2 id="painel-a11y-titulo" className="flex items-center gap-2 text-xl font-bold">
            <Accessibility aria-hidden className="size-6" /> Acessibilidade
          </h2>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="grid size-12 place-items-center rounded-full hover:bg-canvas"
            aria-label="Fechar painel de acessibilidade"
          >
            <X aria-hidden className="size-6" />
          </button>
        </div>

        <div className="space-y-7 p-5">
          <p className="text-muted">Os ajustes valem na hora e ficam salvos neste navegador.</p>

          <Choice
            legend="Tamanho do texto"
            name="a11y-fonte"
            value={prefs.fonte}
            onChange={(v) => set('fonte', v)}
            options={FONT_OPTIONS.map((o) => ({
              ...o,
              render: (
                <span aria-hidden className={`font-bold ${o.sample}`}>
                  Aa
                </span>
              ),
            }))}
          />

          <Choice
            legend="Cores"
            name="a11y-contraste"
            value={prefs.contraste}
            onChange={(v) => set('contraste', v)}
            options={CONTRAST_OPTIONS.map((o) => ({
              ...o,
              render: (
                <span aria-hidden className={`grid size-9 place-items-center rounded-full font-bold ${o.swatch}`}>
                  A
                </span>
              ),
            }))}
          />

          <div className="space-y-1">
            {TOGGLES.map((t) => (
              <Switch key={t.key} label={t.label} hint={t.hint} checked={prefs[t.key]} onChange={() => set(t.key, !prefs[t.key])} />
            ))}
          </div>

          <div className="space-y-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={() => setPrefs(DEFAULT_PREFS)}
              disabled={changed === 0}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] border-2 border-ink font-semibold transition hover:bg-canvas disabled:border-line disabled:text-muted"
            >
              <RotateCcw aria-hidden className="size-5" /> Voltar ao padrão
            </button>
            <p className="text-sm text-muted">
              Atalhos: <kbd className="font-semibold">Alt+1</kbd> conteúdo, <kbd className="font-semibold">Alt+2</kbd> menu,{' '}
              <kbd className="font-semibold">Alt+3</kbd> busca, <kbd className="font-semibold">Alt+4</kbd> rodapé.
            </p>
            <Link to="/acessibilidade" className="inline-flex min-h-11 items-center font-semibold">
              Saiba mais sobre a acessibilidade do site
            </Link>
          </div>
        </div>
      </dialog>
    </>
  )
}
