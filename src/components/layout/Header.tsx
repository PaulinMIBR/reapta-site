import { Contrast, Headset, Menu, Minus, Plus, Search, ShoppingBag, Truck, User, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { categories } from '../../data/catalog'
import { commerce, company } from '../../data/company'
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

/** Barra de topo: frete, atendimento e ajustes de leitura (persona Dona Lúcia). */
function TopBar() {
  const { prefs, setPrefs } = useStore()
  const step = FONT_STEPS.indexOf(prefs.fonte)
  const btn =
    'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold text-white transition hover:bg-white/15 disabled:opacity-40'
  return (
    <div className="bg-ink text-white">
      <div className="container-page flex items-center justify-between gap-4">
        <p className="flex items-center gap-2 text-sm">
          <Truck aria-hidden className="size-4 shrink-0 text-brand" />
          <span className="whitespace-nowrap">
            Frete grátis <span className="max-sm:hidden">acima de </span>
            <span className="sm:hidden">+ de </span>
            {formatPrice(commerce.freteGratisAcima)}
            <span className="max-md:hidden"> para todo o Brasil</span>
          </span>
        </p>
        <div className="flex items-center gap-1">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} mr-2 no-underline max-lg:hidden`}
          >
            <Headset aria-hidden className="size-4 text-brand" /> Atendimento {company.whatsappLabel}
            <span className="sr-only"> pelo WhatsApp (abre em nova aba)</span>
          </a>
          <div role="group" aria-label="Ajustes de leitura" className="flex items-center">
            <button
              type="button"
              className={btn}
              disabled={step === 0}
              onClick={() => setPrefs({ ...prefs, fonte: FONT_STEPS[step - 1] })}
              aria-label="Diminuir tamanho do texto"
            >
              <Minus aria-hidden className="size-3" />A
            </button>
            <button
              type="button"
              className={btn}
              disabled={step === FONT_STEPS.length - 1}
              onClick={() => setPrefs({ ...prefs, fonte: FONT_STEPS[step + 1] })}
              aria-label="Aumentar tamanho do texto"
            >
              <Plus aria-hidden className="size-3" />A
            </button>
            <button
              type="button"
              className={`${btn} aria-pressed:bg-white aria-pressed:text-ink`}
              aria-pressed={prefs.contraste === 'alto'}
              onClick={() => setPrefs({ ...prefs, contraste: prefs.contraste === 'alto' ? 'normal' : 'alto' })}
            >
              <Contrast aria-hidden className="size-4" />
              <span className="sr-only lg:not-sr-only">Alto contraste</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SearchForm({ id }: { id: string }) {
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
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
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
        className="grid size-12 place-items-center rounded-full transition hover:bg-canvas lg:hidden"
        aria-haspopup="dialog"
      >
        <Menu aria-hidden className="size-6" />
        <span className="sr-only">Abrir menu</span>
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,100vw)] max-w-none overflow-y-auto bg-white p-0 backdrop:bg-ink/50 open:animate-sheet"
        onClick={(e) => e.target === ref.current && ref.current?.close()}
      >
        <div className="flex items-center justify-between bg-brand p-4">
          <p className="text-xl font-bold">Menu</p>
          <button type="button" onClick={() => ref.current?.close()} className="grid size-12 place-items-center rounded-full hover:bg-black/10">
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
                  className="flex min-h-14 items-center rounded-2xl px-4 text-xl font-bold text-ink no-underline hover:bg-canvas aria-[current=page]:bg-brand-soft aria-[current=page]:text-brand-ink"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/conta" className="flex min-h-14 items-center rounded-2xl px-4 text-xl font-bold text-ink no-underline hover:bg-canvas">
                Minha conta
              </NavLink>
            </li>
          </ul>
          <p className="mt-6 mb-2 px-4 text-sm font-semibold text-muted">Categorias</p>
          <ul>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link to={`/categoria/${c.slug}`} className="flex min-h-12 items-center rounded-xl px-4 text-ink no-underline hover:bg-canvas">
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
  const icon = 'relative grid size-12 place-items-center rounded-full text-ink no-underline transition hover:bg-canvas aria-[current=page]:bg-brand-soft'

  return (
    <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_var(--color-line)]">
      <TopBar />
      <div className="container-page flex items-center gap-2 py-3 lg:gap-8 lg:py-4">
        <Link to="/" className="shrink-0 rounded-md" aria-label="Reapta — página inicial">
          <img src={asset('brand/logo-reapta.png')} alt="" width={576} height={240} className="h-11 w-auto lg:h-14" />
        </Link>

        <nav aria-label="Menu principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className="inline-flex min-h-11 items-center rounded-full px-3.5 font-semibold whitespace-nowrap text-ink no-underline transition hover:bg-canvas aria-[current=page]:bg-ink aria-[current=page]:text-white"
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto hidden w-full max-w-sm lg:block xl:max-w-md">
          <SearchForm key={searchKey} id="busca-desktop" />
        </div>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <NavLink to="/conta" className={`${icon} hidden lg:grid`} aria-label="Minha conta">
            <User aria-hidden className="size-6" />
          </NavLink>
          <NavLink to="/carrinho" className={icon} aria-label={count ? `Meu carrinho, ${count} ${count === 1 ? 'item' : 'itens'}` : 'Meu carrinho'}>
            <ShoppingBag aria-hidden className="size-6" />
            {count > 0 && (
              <span aria-hidden className="absolute -top-0.5 -right-0.5 grid min-w-6 place-items-center rounded-full border-2 border-white bg-brand px-1 text-xs font-bold text-ink">
                {count}
              </span>
            )}
          </NavLink>
          <MobileMenu />
        </div>
      </div>
      <div className="container-page pb-3 lg:hidden">
        <SearchForm key={searchKey} id="busca-mobile" />
      </div>
    </header>
  )
}
