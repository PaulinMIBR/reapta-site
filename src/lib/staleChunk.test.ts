import { describe, expect, it, vi } from 'vitest'
import { isStaleChunkError, reloadOnce } from './staleChunk'

const memoria = () => {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
}

describe('aba aberta antes de uma nova publicação (unidade)', () => {
  it('reconhece o erro de arquivo de página que não existe mais (Chrome, Firefox e Safari)', () => {
    expect(
      isStaleChunkError(new TypeError('Failed to fetch dynamically imported module: https://reapta.netlify.app/assets/Cart-DQGKnT8f.js')),
    ).toBe(true)
    expect(isStaleChunkError(new TypeError('error loading dynamically imported module'))).toBe(true)
    expect(isStaleChunkError(new TypeError('Importing a module script failed.'))).toBe(true)
    expect(isStaleChunkError(new Error("'text/html' is not a valid JavaScript MIME type."))).toBe(true)
  })

  it('não confunde com outros erros', () => {
    expect(isStaleChunkError(new Error('Cannot read properties of undefined'))).toBe(false)
    expect(isStaleChunkError(undefined)).toBe(false)
  })

  it('recarrega uma vez e não entra em loop', () => {
    const storage = memoria()
    const reload = vi.fn()
    let agora = 1_000_000
    expect(reloadOnce(storage, reload, () => agora)).toBe(true)
    agora += 2_000
    expect(reloadOnce(storage, reload, () => agora)).toBe(false) // 2 s depois: não recarrega de novo
    agora += 60_000
    expect(reloadOnce(storage, reload, () => agora)).toBe(true) // bem depois (outra publicação): pode
    expect(reload).toHaveBeenCalledTimes(2)
  })
})
