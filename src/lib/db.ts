import type { Order, Ticket } from '../types'

/**
 * Banco de dados SIMULADO do protótipo (o escopo do grupo é só front-end).
 *
 * Funciona como um banco pequeno de documentos:
 * - cada coleção (pedidos, suporte) fica num CACHE em memória;
 * - toda gravação também vai para um "driver" de armazenamento;
 * - a latência é configurável, para a tela se comportar como se houvesse servidor.
 *
 * No navegador o driver é o localStorage (o pedido continua lá depois de recarregar).
 * Nos testes o driver é a memória (`memoryDriver`) ou um mock do Vitest (`vi.fn`),
 * o que permite simular também falhas do banco.
 *
 * Para ligar num banco real no futuro, basta trocar esta implementação mantendo
 * a interface `Collection` (list, get, insert, update).
 */

export interface StorageDriver {
  read(key: string): string | null
  write(key: string, value: string): void
}

/** Driver em memória: usado nos testes e como reserva quando o navegador bloqueia o armazenamento. */
export function memoryDriver(initial: Record<string, string> = {}): StorageDriver & { dump(): Record<string, string> } {
  const data = new Map(Object.entries(initial))
  return {
    read: (key) => data.get(key) ?? null,
    write: (key, value) => void data.set(key, value),
    dump: () => Object.fromEntries(data),
  }
}

/** Driver do navegador (localStorage). Se o armazenamento estiver bloqueado, o cache em memória continua valendo. */
export const browserDriver: StorageDriver = {
  read: (key) => {
    try {
      return window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  write: (key, value) => {
    try {
      window.localStorage.setItem(key, value)
    } catch {
      /* sem armazenamento: os dados ficam só no cache desta visita */
    }
  },
}

export class DbError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DbError'
  }
}

export interface Collection<T extends { id: string }> {
  list(): Promise<T[]>
  get(id: string): Promise<T | undefined>
  insert(doc: T): Promise<T>
  update(id: string, patch: Partial<T>): Promise<T>
}

export interface DbOptions {
  driver: StorageDriver
  /** atraso artificial de cada operação, em ms (0 nos testes) */
  latencyMs?: number
  prefix?: string
}

export function createDb({ driver, latencyMs = 0, prefix = 'reapta:db:' }: DbOptions) {
  const cache = new Map<string, unknown[]>()
  const wait = () => (latencyMs > 0 ? new Promise<void>((r) => setTimeout(r, latencyMs)) : Promise.resolve())

  function collection<T extends { id: string }>(name: string): Collection<T> {
    const key = prefix + name

    const rows = (): T[] => {
      if (!cache.has(name)) {
        let saved: T[] = []
        try {
          saved = JSON.parse(driver.read(key) ?? '[]') as T[]
        } catch {
          saved = [] // dado corrompido: começa vazio em vez de quebrar a página
        }
        cache.set(name, saved)
      }
      return cache.get(name) as T[]
    }

    const persist = (next: T[]) => {
      try {
        driver.write(key, JSON.stringify(next))
      } catch {
        throw new DbError('Não foi possível salvar. Tente novamente em instantes.')
      }
      cache.set(name, next) // só atualiza o cache depois que a gravação deu certo
    }

    return {
      async list() {
        await wait()
        return rows().map((r) => ({ ...r }))
      },
      async get(id) {
        await wait()
        const found = rows().find((r) => r.id === id)
        return found ? { ...found } : undefined
      },
      async insert(doc) {
        await wait()
        if (rows().some((r) => r.id === doc.id)) throw new DbError(`O registro ${doc.id} já existe.`)
        persist([...rows(), doc])
        return { ...doc }
      },
      async update(id, patch) {
        await wait()
        const current = rows().find((r) => r.id === id)
        if (!current) throw new DbError(`O registro ${id} não foi encontrado.`)
        const next = { ...current, ...patch, id }
        persist(rows().map((r) => (r.id === id ? next : r)))
        return { ...next }
      },
    }
  }

  return {
    orders: collection<Order>('pedidos'),
    tickets: collection<Ticket>('suporte'),
  }
}

export type Db = ReturnType<typeof createDb>
