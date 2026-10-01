import { Compass } from 'lucide-react'
import { SearchForm } from '../components/layout/SearchForm'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/Feedback'
import { useTitle } from '../lib/useTitle'

/** Link quebrado (edge case 4): mensagem clara + alternativa de navegação. */
export default function NotFound() {
  useTitle('Página não encontrada')
  return (
    <div className="container-page py-12">
      <EmptyState
        icon={Compass}
        level={1}
        title="Não encontramos esta página"
        actions={
          <>
            <ButtonLink to="/">Ir para o início</ButtonLink>
            <ButtonLink to="/produtos" variant="secondary">
              Ver produtos
            </ButtonLink>
          </>
        }
      >
        <p>O link pode estar errado ou a página mudou de lugar. Busque o que você precisa:</p>
        <div className="mx-auto mt-4 max-w-sm text-left">
          <SearchForm id="busca-404" label="Buscar a partir desta página" />
        </div>
      </EmptyState>
    </div>
  )
}
