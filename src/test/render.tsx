import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { StoreProvider } from '../context/StoreContext'
import { routes } from '../routes'

/** Monta o site inteiro numa rota, como no navegador. */
export function renderRoute(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return {
    router,
    ...render(
      <StoreProvider>
        <RouterProvider router={router} />
      </StoreProvider>,
    ),
  }
}
