import { Search } from 'lucide-react'
import { useId, useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { formatPrice } from '../../lib/format'
import { search } from '../../lib/search'
import { SafeImage } from '../ui/SafeImage'

const MAX_SUGGESTIONS = 5

/**
 * Busca com sugestões enquanto digita (padrão ARIA "combobox"):
 * setas navegam, Enter abre o produto escolhido (ou busca o texto), Esc fecha.
 */
/** `label` diferencia buscas quando há mais de uma na página (ex.: a da 404). */
export function SearchForm({ id, label = 'Buscar produtos' }: { id: string; label?: string }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const listId = useId()
  const [value, setValue] = useState(pathname === '/produtos' ? (params.get('q') ?? '') : '')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  const suggestions = useMemo(
    () =>
      value.trim().length >= 2
        ? search(value)
            .slice(0, MAX_SUGGESTIONS)
            .map((r) => r.product)
        : [],
    [value],
  )
  const expanded = open && suggestions.length > 0

  const goTo = (slug: string) => {
    setOpen(false)
    navigate(`/produto/${slug}`)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (expanded && active >= 0) return goTo(suggestions[active].slug)
    setOpen(false)
    const q = value.trim()
    navigate(q ? `/produtos?q=${encodeURIComponent(q)}` : '/produtos')
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setOpen(false)
      setActive(-1)
    } else if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault()
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    }
  }

  return (
    <form role="search" aria-label={label} onSubmit={submit} className="relative w-full">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search aria-hidden className="pointer-events-none absolute top-6 left-4 size-5 -translate-y-1/2 text-muted" />
      <input
        id={id}
        type="search"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(true)}
        // atraso: deixa o clique numa sugestão acontecer antes de fechar a lista
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        placeholder="O que você está procurando?"
        enterKeyHint="search"
        className="block min-h-12 w-full rounded-full border-2 border-transparent bg-canvas pr-24 pl-12 text-base transition placeholder:text-muted hover:border-line focus:border-ink focus:bg-white focus:outline-none"
      />
      <button
        type="submit"
        className="absolute top-1 right-1 inline-flex min-h-10 items-center rounded-full bg-ink px-4 text-sm font-semibold text-white transition hover:bg-black active:scale-[0.97]"
      >
        Buscar
      </button>

      <p className="sr-only" aria-live="polite">
        {expanded ? `${suggestions.length} sugestões. Use as setas para escolher.` : ''}
      </p>
      <ul
        id={listId}
        role="listbox"
        aria-label="Sugestões de produtos"
        hidden={!expanded}
        className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-[var(--radius-card)] bg-white p-2 shadow-[var(--shadow-lift)]"
      >
        {suggestions.map((p, i) => (
          <li
            key={p.id}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === active}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => goTo(p.slug)}
            className={`flex cursor-pointer items-center gap-3 rounded-2xl p-2 ${i === active ? 'bg-brand-soft' : 'hover:bg-canvas'}`}
          >
            <SafeImage
              src={p.imagens[0]?.src}
              small={p.imagens[0]?.srcPequena}
              sizes="48px"
              alt=""
              width={48}
              height={48}
              className="size-12 shrink-0 rounded-xl bg-canvas object-contain mix-blend-multiply"
            />
            <span className="min-w-0 flex-1">
              <span className="line-clamp-2 leading-snug font-medium">{p.name}</span>
              <span className="text-sm text-muted">{formatPrice(Math.min(...p.variants.map((v) => v.preco)))}</span>
            </span>
          </li>
        ))}
      </ul>
    </form>
  )
}
