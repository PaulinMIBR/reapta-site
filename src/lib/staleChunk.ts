/**
 * Aba aberta ANTES de uma nova publicação do site.
 *
 * Cada publicação gera arquivos de página com nomes novos (ex.: Cart-23mfzd5N.js).
 * Uma aba antiga ainda procura os nomes antigos; o Netlify devolve o index.html no
 * lugar e a página não carrega ("Esta página não carregou"). A saída é recarregar
 * a aba uma vez, para ela pegar a versão nova. A marca na sessão evita recarregar
 * em loop se o problema for outro.
 */

const KEY = 'reapta:recarregou-versao'
const JANELA_MS = 10_000

const PADROES = [
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /unable to preload css/i,
  /not a valid javascript mime type/i,
  /'text\/html' is not a valid javascript/i,
]

/** O erro é de arquivo de página que não existe mais? */
export function isStaleChunkError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? '')
  return PADROES.some((p) => p.test(message))
}

/** Recarrega uma vez. Devolve false se já recarregou há pouco (aí mostra o erro normal). */
export function reloadOnce(
  storage: Pick<Storage, 'getItem' | 'setItem'> = window.sessionStorage,
  reload: () => void = () => window.location.reload(),
  now: () => number = Date.now,
): boolean {
  try {
    const last = Number(storage.getItem(KEY) ?? 0)
    if (now() - last < JANELA_MS) return false
    storage.setItem(KEY, String(now()))
  } catch {
    /* sem sessionStorage: recarrega mesmo assim */
  }
  reload()
  return true
}
