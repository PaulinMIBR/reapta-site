import { createContext, useContext, useState, type ReactNode } from 'react'
import { browserDriver, createDb, memoryDriver, type Db, type StorageDriver } from '../lib/db'
import { createOrderService, type OrderService } from '../lib/orders'
import { createSupportService, type SupportService } from '../lib/support'

/**
 * Serviços do "back-end simulado": pedidos e suporte, sobre o banco em cache.
 * No site: localStorage + 600 ms de latência (parece um servidor de verdade).
 * Nos testes: `createServices({ driver: memoryDriver() })`, sem latência.
 */
export interface Services {
  db: Db
  orders: OrderService
  support: SupportService
}

// eslint-disable-next-line react-refresh/only-export-components
export function createServices({ driver = memoryDriver(), latencyMs = 0 }: { driver?: StorageDriver; latencyMs?: number } = {}): Services {
  const db = createDb({ driver, latencyMs })
  return { db, orders: createOrderService(db), support: createSupportService(db) }
}

const ServicesContext = createContext<Services | null>(null)

export function ServicesProvider({ services, children }: { services?: Services; children: ReactNode }) {
  const [value] = useState(() => services ?? createServices({ driver: browserDriver, latencyMs: 600 }))
  return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useServices() {
  const ctx = useContext(ServicesContext)
  if (!ctx) throw new Error('useServices precisa estar dentro de <ServicesProvider>')
  return ctx
}
