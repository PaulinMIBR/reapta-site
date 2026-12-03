import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import Home from './pages/Home'

// Cada página vira um arquivo JS separado (carrega mais rápido em conexão lenta).
const Catalog = lazy(() => import('./pages/Catalog'))
const ProductPage = lazy(() => import('./pages/ProductPage'))
const Cart = lazy(() => import('./pages/Cart'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Compare = lazy(() => import('./pages/Compare'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const Help = lazy(() => import('./pages/Help'))
const Policy = lazy(() => import('./pages/Policy'))
const Account = lazy(() => import('./pages/Account'))
const Orders = lazy(() => import('./pages/Orders'))
const Support = lazy(() => import('./pages/Support'))
const AccessibilityStatement = lazy(() => import('./pages/AccessibilityStatement'))
const NotFound = lazy(() => import('./pages/NotFound'))

/** Rotas do site (exportadas para os testes montarem qualquer página). */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'produtos', element: <Catalog /> },
      { path: 'categoria/:slug', element: <Catalog /> },
      { path: 'produto/:slug', element: <ProductPage /> },
      { path: 'carrinho', element: <Cart /> },
      { path: 'checkout', element: <Checkout /> },
      { path: 'comparar', element: <Compare /> },
      { path: 'quem-somos', element: <About /> },
      { path: 'contato', element: <Contact /> },
      { path: 'ajuda', element: <Help /> },
      { path: 'ajuda/:slug', element: <Policy /> },
      { path: 'conta', element: <Account /> },
      { path: 'pedidos', element: <Orders /> },
      { path: 'suporte', element: <Support /> },
      { path: 'acessibilidade', element: <AccessibilityStatement /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]
