import { Headset, Menu, Minus, Plus, Search, ShoppingBag, Truck, User, X, Contrast } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { categories } from '../../data/catalog'
import { commerce } from '../../data/company'
import { useStore, type FontSize } from '../../context/StoreContext'
import { asset, formatPrice } from '../../lib/format'
import { whatsappLink } from '../../lib/whatsapp'

const mainNav = [
  { to: '/', label: 'Início', end: true },
  { to: '/produtos', label: 'Produtos' },
  { to: '/quem-somos', label: 'Quem somos' },
  { to: '/ajuda', label: 'Ajuda' },
  { to: '/contato', label: 'Contato' },
]

const FONT_STEPS: FontSize[] = ['normal', 'grande', 'maior']

/** Barra de topo: frete grátis + ajustes de leitura (persona Dona Lúcia). */
function TopBar() {
  const { prefs, setPrefs } = useStore()
  const step = FONT_STEPS.indexOf(prefs.fonte)
  const btn =
    'inline-flex min-h-9 min-w-9 items-center justify-center gap-1 rounded-md px-2 text-sm font-semibold hover:bg-white/15 disabled:opacity-40'
  return (
    <div className="bg-ink text-white">
      <div className="container-page flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1 py-1">
        <p className="flex items-center gap-2 text-sm">
          <Truck aria-hidden className="size-4 text-brand" />
          Frete grátis acima de {formatPrice(commerce.freteGratisAcima)} para todo o Brasil
        </p>
        <div role="group" aria-label="Ajustes de leitura" className="flex items-center gap-1">
          <span className="mr-1 hidden text-sm text-white/80 sm:inline">Texto</span>
          <button
            type="button"
            className={btn}
            disabled={step === 0}
            onClick={() => setPrefs({ ...prefs, fonte: FONT_STEPS[step - 1] })}
            aria-label="Diminuir tamanho do texto"
          >
            <Minus aria-hidden className="size-3.5" />A
          </button>
          <button
            type="button"
            className={btn}
            disabled={step === FONT_STEPS.length - 1}
            onClick={() => setPrefs({ ...prefs, fonte: FONT_STEPS[step + 1] })}
            aria-label="Aumentar tamanho do texto"
          >
            <Plus aria-hidden className="size-3.5" />A
          </button>
          <button
            type="button"
            className={btn}
            aria-pressed={prefs.contraste === 'alto'}
            onClick={() => setPrefs({ ...prefs, contraste: prefs.contraste === 'alto' ? 'normal' : 'alto' })}
          >
            <Contrast aria-hidden className="size-4" />
            <span className="hidden sm:inline">Alto contraste</span>
            <span className="sr-only sm:hidden">Alto contraste</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function SearchForm({ id, autoFocus = false }: { id: string; autoFocus?: boolean }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { pathname } = useLocation()
  const [value, setValue] = useState(pathname === '/produtos' ? (params.get('q') ?? '') : '')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const q = value.trim()
    navigate(q ? `/produtos?q=${encodeURIComponent(q)}` : '/produtos')
  }

  return (
    <form role="search" onSubmit={submit} className="relative w-full">
      <label htmlFor={id} className="sr-only">
        Buscar produtos
      </label>
      <input
        id={id}
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(e) => setValue(e.target.value)}
        placeholder="O que você está procurando?"
        enterKeyHint="search"
        className="block min-h-12 w-full rounded-[var(--radius-control)] border border-line-strong bg-white pr-14 pl-4 text-base placeholder:text-muted focus:border-ink focus:outline-2 focus:outline-offset-1 focus:outline-ink"
      />
      <button
        type="submit"
        className="absolute top-1 right-1 grid size-10 place-items-center rounded-lg bg-brand text-ink hover:bg-[#ff8f26]"
        aria-label="Buscar"
      >
        <Search aria-hidden className="size-5" />
      </button>
    </form>
  )
}

function MobileMenu() {
  const ref = useRef<HTMLDialogElement>(null)
  const { pathname } = useLocation()
  useEffect(() => ref.current?.close(), [pathname])

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="grid size-12 place-items-center rounded-[var(--radius-control)] hover:bg-surface lg:hidden"
        aria-haspopup="dialog"
      >
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Abrir menu</span>
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,100vw)] max-w-none overflow-y-auto bg-white p-0 backdrop:bg-black/50"
        onClick={(e) => e.target === ref.current && ref.current?.close()}
      >
        <div className="flex items-center justify-between border-b border-line p-4">
          <p className="text-lg font-semibold">Menu</p>
          <button type="button" onClick={() => ref.current?.close()} className="grid size-12 place-items-center rounded-full hover:bg-surface">
            <X aria-hidden className="size-6" />
            <span className="sr-only">Fechar menu</span>
          </button>
        </div>
        <nav aria-label="Menu principal" className="p-4">
          <ul className="space-y-1">
            {mainNav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className="flex min-h-12 items-center rounded-lg px-3 text-lg font-medium text-ink no-underline hover:bg-surface aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-ink"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="mt-6 mb-2 px-3 text-sm font-semibold text-muted">Categorias</p>
          <ul className="space-y-1">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/categoria/${c.slug}`} className="flex min-h-12 items-center rounded-lg px-3 text-ink no-underline hover:bg-surface">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </dialog>
    </>
  )
}

export function Header() {
  const { count } = useStore()
  const { pathname, search } = useLocation()
  // key muda a cada página: o campo de busca reinicia com o termo da URL
  const searchKey = pathname + search
  const action =
    'flex min-h-12 items-center gap-2 rounded-[var(--radius-control)] px-3 font-medium text-ink no-underline hover:bg-surface'
  return (
    <header className="sticky top-0 z-40 bg-white/95 shadow-[0_1px_0_var(--color-line)] backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <TopBar />
      <div className="container-page flex items-center gap-3 py-3 lg:gap-6">
        <Link to="/" className="shrink-0 rounded-md" aria-label="Reapta — página inicial">
          <img src={asset('brand/logo-reapta.png')} alt="" width={576} height={240} className="h-11 w-auto sm:h-14" />
        </Link>
        <div className="hidden flex-1 lg:block">
          <SearchForm key={searchKey} id="busca-desktop" />
        </div>
        <nav aria-label="Atalhos" className="ml-auto flex items-center gap-1">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={`${action} hidden lg:flex`}>
            <Headset aria-hidden className="size-5" /> Atendimento
            <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
          </a>
          <NavLink to="/conta" className={`${action} hidden lg:flex`}>
            <User aria-hidden className="size-5" /> Minha conta
          </NavLink>
          <NavLink to="/carrinho" className={`${action} relative`}>
            <ShoppingBag aria-hidden className="size-6" />
            <span className="hidden lg:inline">Meu carrinho</span>
            <span className="sr-only lg:hidden">Meu carrinho</span>
            {count > 0 && (
              <span className="absolute top-1 left-7 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-bold text-ink lg:static lg:min-w-6 lg:text-sm">
                {count}
                <span className="sr-only"> {count === 1 ? 'item' : 'itens'}</span>
              </span>
            )}
          </NavLink>
          <MobileMenu />
        </nav>
      </div>
      <div className="container-page pb-3 lg:hidden">
        <SearchForm key={searchKey} id="busca-mobile" />
      </div>
      <nav aria-label="Menu principal" className="hidden border-t border-line lg:block">
        <ul className="container-page flex gap-1">
          {mainNav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className="relative flex min-h-12 items-center px-3 font-medium text-ink no-underline hover:text-brand-ink aria-[current=page]:text-brand-ink aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-[3px] aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-brand"
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
