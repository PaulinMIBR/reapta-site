import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import type { CartItem } from '../types'
import { load, save } from '../lib/storage'
import { DEFAULT_PREFS, type A11yPrefs } from './preferences'
import { cartReducer, countOf, resolveLines, subtotalOf, type CartAction, type CartLine } from './cart'

/* ---------- Avisos (toasts) — feedback do sistema, item 6 do Design System ---------- */
export type ToastTone = 'success' | 'error' | 'warning' | 'info'
export interface Toast {
  id: number
  tone: ToastTone
  message: string
  /** link (`to`) ou ação na hora (`onClick`, ex.: Desfazer) */
  action?: { label: string; to: string } | { label: string; onClick: () => void }
}

interface StoreValue {
  cart: CartItem[]
  lines: CartLine[]
  count: number
  subtotal: number
  dispatch: (a: CartAction) => void

  compare: string[]
  toggleCompare: (productId: string) => boolean
  clearCompare: () => void

  toasts: Toast[]
  notify: (t: Omit<Toast, 'id'>) => void
  dismiss: (id: number) => void

  prefs: A11yPrefs
  setPrefs: (p: A11yPrefs) => void
}

export const MAX_COMPARE = 4

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, undefined, () => load<CartItem[]>('reapta:carrinho', []))
  const [compare, setCompare] = useState<string[]>(() => load('reapta:comparar', []))
  // Junta com o padrão: quem salvou uma versão antiga das preferências não perde nada.
  const [prefs, setPrefs] = useState<A11yPrefs>(() => ({ ...DEFAULT_PREFS, ...load<Partial<A11yPrefs>>('reapta:acessibilidade', {}) }))
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)

  useEffect(() => save('reapta:carrinho', cart), [cart])
  useEffect(() => save('reapta:comparar', compare), [compare])
  useEffect(() => {
    save('reapta:acessibilidade', prefs)
    const root = document.documentElement
    // Cada preferência vira um atributo no <html>; o CSS (index.css) faz o resto.
    root.dataset.fonte = prefs.fonte
    root.dataset.contraste = prefs.contraste
    root.dataset.leitura = prefs.leituraFacil ? 'facil' : 'normal'
    root.dataset.espacamento = prefs.espacamento ? 'amplo' : 'normal'
    root.dataset.links = prefs.destacarLinks ? 'destaque' : 'normal'
    root.dataset.animacoes = prefs.pausarAnimacoes ? 'pausadas' : 'normal'
  }, [prefs])

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const notify = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = nextId.current++
      setToasts((list) => [...list.slice(-2), { ...t, id }])
      // Erros ficam até a pessoa fechar; o resto some sozinho depois de 6s.
      if (t.tone !== 'error') window.setTimeout(() => dismiss(id), 6000)
    },
    [dismiss],
  )

  const toggleCompare = useCallback(
    (productId: string) => {
      if (compare.includes(productId)) {
        setCompare(compare.filter((id) => id !== productId))
        return true
      }
      if (compare.length >= MAX_COMPARE) return false
      setCompare([...compare, productId])
      return true
    },
    [compare],
  )

  const value = useMemo<StoreValue>(() => {
    const lines = resolveLines(cart)
    return {
      cart,
      lines,
      count: countOf(cart),
      subtotal: subtotalOf(lines),
      dispatch,
      compare,
      toggleCompare,
      clearCompare: () => setCompare([]),
      toasts,
      notify,
      dismiss,
      prefs,
      setPrefs,
    }
  }, [cart, compare, toggleCompare, toasts, notify, dismiss, prefs])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore precisa estar dentro de <StoreProvider>')
  return ctx
}
