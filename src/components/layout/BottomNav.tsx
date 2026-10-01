import { Home, LayoutGrid, MessageCircleQuestion, ShoppingBag } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useStore } from '../../context/StoreContext'
import { openAssistant } from '../assistant/events'

/** Navegação fixa no celular: 4 destinos grandes, com texto (não só ícone). */
export function BottomNav() {
  const { count } = useStore()
  const item =
    'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold text-muted no-underline aria-[current=page]:text-brand-ink'
  return (
    <nav aria-label="Navegação rápida" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-safe lg:hidden">
      <div className="flex">
        <NavLink to="/" end className={item}>
          <Home aria-hidden className="size-6" /> Início
        </NavLink>
        <NavLink to="/produtos" className={item}>
          <LayoutGrid aria-hidden className="size-6" /> Produtos
        </NavLink>
        <button type="button" onClick={() => openAssistant()} className={item}>
          <MessageCircleQuestion aria-hidden className="size-6" /> Assistente
        </button>
        <NavLink to="/carrinho" className={`${item} relative`}>
          <ShoppingBag aria-hidden className="size-6" />
          Carrinho
          {count > 0 && (
            <span className="absolute top-1.5 left-1/2 ml-2 grid min-w-5 place-items-center rounded-full bg-brand px-1 text-xs font-bold text-ink">
              {count}
              <span className="sr-only"> {count === 1 ? 'item' : 'itens'}</span>
            </span>
          )}
        </NavLink>
      </div>
    </nav>
  )
}
