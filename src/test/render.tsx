import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { createServices, ServicesProvider, type Services } from '../context/ServicesContext'
import { StoreProvider } from '../context/StoreContext'
import { routes } from '../routes'

/**
 * Monta o site inteiro numa rota, como no navegador.
 * O banco é simulado em memória (sem latência); passe `services` para usar um
 * banco já preenchido ou um mock que falha.
 */
export function renderRoute(path: string, { services = createServices() }: { services?: Services } = {}) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return {
    router,
    services,
    ...render(
      <ServicesProvider services={services}>
        <StoreProvider>
          <RouterProvider router={router} />
        </StoreProvider>
      </ServicesProvider>,
    ),
  }
}
