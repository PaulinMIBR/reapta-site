import { MessageCircle, MessageCircleQuestion, RotateCcw, Send, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { reply, welcome, type AssistantReply } from '../../lib/assistant'
import { formatPrice } from '../../lib/format'
import { whatsappLink } from '../../lib/whatsapp'
import { SafeImage } from '../ui/SafeImage'
import { ASSISTANT_EVENT } from './events'

type Message = ({ id: number; from: 'user' } & { text: string }) | ({ id: number; from: 'bot' } & AssistantReply)

/**
 * Assistente Reapta — fluxo da seção 3 da documentação:
 * abre -> pergunta o que procura -> usuário descreve -> IA relaciona com o catálogo
 * -> mostra sugestões -> usuário abre o produto ou refaz a pergunta.
 */
export function AssistantWidget() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  const [messages, setMessages] = useState<Message[]>([{ id: 0, from: 'bot', ...welcome }])
  const [text, setText] = useState('')
  const [thinking, setThinking] = useState(false)
  const { pathname } = useLocation()
  // Rolou a página: o botão flutuante encolhe para só o ícone e cobre menos conteúdo.
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 320)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const send = (value: string) => {
    const clean = value.trim().slice(0, 300)
    if (!clean || thinking) return
    setMessages((m) => [...m, { id: nextId.current++, from: 'user', text: clean }])
    setText('')
    setThinking(true)
    // pequena pausa para o "pensando..." ser percebido (feedback de carregamento)
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: 'bot', ...reply(clean) }])
      setThinking(false)
    }, 450)
  }

  useEffect(() => {
    const onOpen = (e: Event) => {
      dialog.current?.showModal()
      const msg = (e as CustomEvent<string | undefined>).detail
      if (msg) send(msg)
      else window.setTimeout(() => input.current?.focus(), 50)
    }
    window.addEventListener(ASSISTANT_EVENT, onOpen)
    return () => window.removeEventListener(ASSISTANT_EVENT, onOpen)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => dialog.current?.close(), [pathname])

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' })
  }, [messages, thinking])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(text)
  }

  const restart = () => {
    setMessages([{ id: nextId.current++, from: 'bot', ...welcome }])
    input.current?.focus()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          dialog.current?.showModal()
          window.setTimeout(() => input.current?.focus(), 50)
        }}
        aria-haspopup="dialog"
        aria-label="Abrir o Assistente Reapta"
        className={`fixed right-6 bottom-6 z-30 hidden min-h-14 items-center gap-2 rounded-full bg-ink font-semibold text-white shadow-[var(--shadow-lift)] transition-all duration-300 ease-[var(--ease-out-expo)] hover:bg-black active:scale-[0.98] lg:flex ${compact ? 'w-14 justify-center px-0' : 'pr-5 pl-4'}`}
      >
        <MessageCircleQuestion aria-hidden className="size-6 shrink-0 text-brand" />
        {!compact && <span aria-hidden>Assistente Reapta</span>}
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="assistente-titulo"
        className="m-0 mt-auto h-[min(42rem,92dvh)] max-h-none w-full max-w-none overflow-hidden rounded-t-[var(--radius-card)] bg-white p-0 shadow-[var(--shadow-lift)] backdrop:bg-ink/40 open:animate-sheet sm:mr-6 sm:mb-6 sm:ml-auto sm:w-[26rem] sm:rounded-[var(--radius-card)]"
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-3 border-b border-line bg-brand px-4 py-3 text-ink">
            <MessageCircleQuestion aria-hidden className="size-7" />
            <div className="flex-1">
              <h2 id="assistente-titulo" className="text-lg leading-tight">
                Assistente Reapta
              </h2>
              <p className="text-sm">Responde só com produtos do catálogo</p>
            </div>
            <button
              type="button"
              onClick={restart}
              className="grid size-11 place-items-center rounded-full hover:bg-black/10"
              aria-label="Recomeçar conversa"
            >
              <RotateCcw aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="grid size-11 place-items-center rounded-full hover:bg-black/10"
              aria-label="Fechar assistente"
            >
              <X aria-hidden className="size-6" />
            </button>
          </div>

          <div ref={list} role="log" aria-live="polite" aria-label="Conversa" className="flex-1 space-y-4 overflow-y-auto bg-surface p-4">
            {messages.map((m) =>
              m.from === 'user' ? (
                <div key={m.id} className="ml-10 rounded-[var(--radius-card)] rounded-br-sm bg-ink p-3 text-white">
                  <span className="sr-only">Você disse: </span>
                  {m.text}
                </div>
              ) : (
                <BotMessage key={m.id} m={m} onChip={send} />
              ),
            )}
            {thinking && (
              <p className="flex items-center gap-2 text-muted" role="status">
                <span className="flex gap-1" aria-hidden>
                  <span className="size-2 animate-pulse rounded-full bg-muted" />
                  <span className="size-2 animate-pulse rounded-full bg-muted [animation-delay:120ms]" />
                  <span className="size-2 animate-pulse rounded-full bg-muted [animation-delay:240ms]" />
                </span>
                Procurando no catálogo…
              </p>
            )}
          </div>

          <form
            onSubmit={onSubmit}
            className="flex items-center gap-2 border-t border-line bg-white px-4 pt-3 pb-[max(0.875rem,env(safe-area-inset-bottom))]"
          >
            <label htmlFor="assistente-campo" className="sr-only">
              Escreva sua pergunta
            </label>
            <input
              ref={input}
              id="assistente-campo"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={300}
              autoComplete="off"
              placeholder="Ex.: cinto para não escorregar"
              className="min-h-12 min-w-0 flex-1 rounded-full border-2 border-transparent bg-canvas px-5 transition placeholder:text-muted focus:border-ink focus:bg-white focus-visible:outline-none"
            />
            <button
              type="submit"
              disabled={!text.trim() || thinking}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-white transition hover:bg-black disabled:bg-canvas disabled:text-muted"
              aria-label="Enviar pergunta"
            >
              <Send aria-hidden className="size-5" />
            </button>
          </form>
        </div>
      </dialog>
    </>
  )
}

function BotMessage({ m, onChip }: { m: AssistantReply; onChip: (v: string) => void }) {
  return (
    <div className="mr-6 space-y-3">
      <div className="rounded-[var(--radius-card)] rounded-bl-sm border border-line bg-white p-3">
        <span className="sr-only">Assistente: </span>
        <p>{m.text}</p>
        {m.products && (
          <ul className="mt-3 space-y-2">
            {m.products.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/produto/${p.slug}`}
                  className="flex items-center gap-3 rounded-[var(--radius-control)] border border-line p-2 text-ink no-underline hover:border-ink"
                >
                  <SafeImage
                    src={p.imagens[0]?.src}
                    small={p.imagens[0]?.srcPequena}
                    sizes="64px"
                    alt=""
                    width={64}
                    height={64}
                    className="size-16 shrink-0 rounded-md object-contain"
                  />
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-medium">{p.name}</span>
                    <span className="text-sm text-muted">{formatPrice(Math.min(...p.variants.map((v) => v.preco)))}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {m.searchQuery && m.totalResults && m.totalResults > (m.products?.length ?? 0) && (
          <Link to={`/produtos?q=${encodeURIComponent(m.searchQuery)}`} className="mt-3 inline-flex min-h-11 items-center font-semibold">
            Ver todos os {m.totalResults} resultados
          </Link>
        )}
        {m.note && <p className="mt-3 border-t border-line pt-3 text-sm text-muted">{m.note}</p>}
      </div>
      {m.handoff && (
        <a
          href={whatsappLink('Olá, Reapta! Vim pelo assistente do site e quero tirar uma dúvida.')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-success bg-white px-4 font-semibold text-success no-underline hover:bg-success-soft"
        >
          <MessageCircle aria-hidden className="size-5" /> Falar com a equipe no WhatsApp
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
      )}
      {m.chips && (
        <ul className="flex flex-wrap gap-2" aria-label="Sugestões">
          {m.chips.map((c) => (
            <li key={c.value}>
              <button
                type="button"
                onClick={() => onChip(c.value)}
                className="min-h-11 rounded-full border border-line-strong bg-white px-4 text-left text-sm font-medium hover:border-ink hover:bg-brand-soft"
              >
                {c.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
