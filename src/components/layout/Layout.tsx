import { Component, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { AssistantWidget } from '../assistant/AssistantWidget'
import { ButtonLink } from '../ui/Button'
import { EmptyState, Skeleton } from '../ui/Feedback'
import { Toaster } from '../ui/Toaster'
import { BottomNav } from './BottomNav'
import { Footer } from './Footer'
import { Header } from './Header'
import { SkipLinks } from './SkipLinks'
import { VLibras } from './VLibras'
import { isStaleChunkError, reloadOnce } from '../../lib/staleChunk'

/** Leva o foco e a rolagem para o topo a cada troca de página (leitor de tela percebe a mudança). */
function RouteFocus() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    window.scrollTo(0, 0)
    document.getElementById('conteudo')?.focus({ preventScroll: true })
  }, [pathname])
  return null
}

class RouteErrorBoundary extends Component<{ children: ReactNode }, { error: boolean; reloading: boolean }> {
  state = { error: false, reloading: false }
  static getDerivedStateFromError(error: unknown) {
    // Aba aberta antes de uma nova publicação: recarrega uma vez em vez de mostrar erro.
    return { error: true, reloading: isStaleChunkError(error) }
  }
  componentDidCatch(error: unknown) {
    if (isStaleChunkError(error) && !reloadOnce()) this.setState({ reloading: false })
  }
  render() {
    if (this.state.reloading) return <PageSkeleton />
    if (this.state.error) {
      return (
        <div className="container-page py-12">
          <EmptyState
            icon={AlertTriangle}
            level={1}
            title="Esta página não carregou"
            actions={<ButtonLink to="/">Voltar ao início</ButtonLink>}
          >
            Algo deu errado ao montar a página. Tente recarregar. Se continuar, fale com a Reapta pelo WhatsApp.
          </EmptyState>
        </div>
      )
    }
    return this.props.children
  }
}

function PageSkeleton() {
  return (
    <div className="container-page space-y-4 py-10" aria-busy="true" aria-label="Carregando página">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <div className="grid grid-cols-2 gap-4 pt-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="aspect-[3/4]" />
        ))}
      </div>
    </div>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  return (
    <>
      <SkipLinks />
      <Header />
      <RouteFocus />
      <main id="conteudo" tabIndex={-1} className="outline-none">
        {/* key: trocar de página limpa um erro anterior */}
        <RouteErrorBoundary key={pathname}>
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </RouteErrorBoundary>
      </main>
      <Footer />
      <BottomNav />
      <AssistantWidget />
      <Toaster />
      <VLibras />
    </>
  )
}
