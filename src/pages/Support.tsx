import { Headset, Send } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Feedback'
import { SelectField, TextArea, TextField } from '../components/ui/Field'
import { useServices } from '../context/ServicesContext'
import { load, save } from '../lib/storage'
import { ASSUNTOS } from '../lib/support'
import { useTitle } from '../lib/useTitle'
import type { Ticket } from '../types'

const ACTIVE_KEY = 'reapta:suporte-atual'
const time = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

/**
 * Atendimento: entrar em contato com o suporte e trocar mensagens.
 * As respostas são SIMULADAS (src/lib/support.ts) e tudo fica gravado no
 * banco simulado, com protocolo, como num sistema de atendimento real.
 */
export default function Support() {
  useTitle('Atendimento')
  const { support } = useServices()
  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [loading, setLoading] = useState(() => Boolean(load<string | null>(ACTIVE_KEY, null)))
  const [errors, setErrors] = useState<{ nome?: string; mensagem?: string }>({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [text, setText] = useState('')
  const chatForm = useRef<HTMLFormElement>(null)
  const focusInput = () => chatForm.current?.querySelector<HTMLInputElement>('[name="texto"]')?.focus()
  const log = useRef<HTMLOListElement>(null)

  // Retoma o atendimento aberto (sobrevive a recarregar a página).
  useEffect(() => {
    const id = load<string | null>(ACTIVE_KEY, null)
    if (!id) return
    support
      .get(id)
      .then((t) => setTicket(t ?? null))
      .finally(() => setLoading(false))
  }, [support])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [ticket?.mensagens.length, busy])

  const open = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const d = new FormData(form)
    const nome = String(d.get('nome')).trim()
    const mensagem = String(d.get('mensagem')).trim()
    const found = {
      nome: nome ? undefined : 'Digite seu nome.',
      mensagem: mensagem.length >= 5 ? undefined : 'Escreva sua mensagem (pelo menos 5 letras).',
    }
    setErrors(found)
    if (found.nome || found.mensagem) {
      form.querySelector<HTMLElement>(`[name="${found.nome ? 'nome' : 'mensagem'}"]`)?.focus()
      return
    }
    setBusy(true)
    setError('')
    try {
      const t = await support.open({ nome, assunto: String(d.get('assunto')), mensagem })
      save(ACTIVE_KEY, t.id)
      setTicket(t)
      window.setTimeout(focusInput)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!ticket || !text.trim()) return
    const mensagem = text
    setText('')
    setBusy(true)
    setError('')
    try {
      setTicket(await support.send(ticket.id, mensagem))
    } catch (err) {
      setError((err as Error).message)
      setText(mensagem)
    } finally {
      setBusy(false)
      focusInput()
    }
  }

  const close = async () => {
    if (!ticket) return
    setTicket(await support.close(ticket.id))
    save(ACTIVE_KEY, null)
  }

  const restart = () => {
    setTicket(null)
    setErrors({})
    save(ACTIVE_KEY, null)
  }

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Contato', to: '/contato' }, { label: 'Atendimento' }]} />
      <h1 className="mt-2">Atendimento</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Fale com o suporte por aqui. Demonstração: as respostas são simuladas e a conversa fica salva neste navegador. Para falar com uma
        pessoa agora, use o <Link to="/contato">WhatsApp ou telefone</Link>.
      </p>

      <div className="mt-6 max-w-3xl">
        {loading && <p role="status">Carregando atendimento…</p>}

        {!loading && !ticket && (
          <section aria-labelledby="novo-atendimento" className="card p-5 sm:p-6">
            <h2 id="novo-atendimento" className="text-xl">
              Abrir atendimento
            </h2>
            <form noValidate onSubmit={open} className="mt-5 space-y-4">
              <TextField name="nome" label="Seu nome" autoComplete="name" error={errors.nome} />
              <SelectField name="assunto" label="Assunto" defaultValue={ASSUNTOS[0]}>
                {ASSUNTOS.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </SelectField>
              <TextArea name="mensagem" label="Sua mensagem" hint="Ex.: qual o status do pedido RPT-1001?" error={errors.mensagem} />
              {error && <Alert tone="error">{error}</Alert>}
              <Button type="submit" loading={busy} loadingText="Abrindo…" icon={<Headset aria-hidden className="size-5" />}>
                Iniciar atendimento
              </Button>
            </form>
          </section>
        )}

        {ticket && (
          <section aria-labelledby="conversa" className="card flex flex-col p-0">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
              <div>
                <h2 id="conversa" className="text-xl">
                  Protocolo {ticket.id}
                </h2>
                <p className="text-sm text-muted">
                  {ticket.assunto} · {ticket.status === 'aberto' ? 'Em atendimento' : 'Encerrado'}
                </p>
              </div>
              {ticket.status === 'aberto' ? (
                <Button type="button" variant="quiet" onClick={close}>
                  Encerrar atendimento
                </Button>
              ) : (
                <Button type="button" variant="secondary" onClick={restart}>
                  Novo atendimento
                </Button>
              )}
            </header>

            <ol ref={log} aria-label="Mensagens" aria-live="polite" className="max-h-[28rem] space-y-3 overflow-y-auto p-4">
              {ticket.mensagens.map((m) => (
                <li key={m.id} className={`flex ${m.autor === 'cliente' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 whitespace-pre-line ${m.autor === 'cliente' ? 'bg-ink text-white' : 'bg-canvas text-ink'}`}
                  >
                    <span className="sr-only">{m.autor === 'cliente' ? 'Você disse:' : 'Atendimento Reapta:'} </span>
                    {m.texto}
                    <span className={`mt-1 block text-xs ${m.autor === 'cliente' ? 'text-white/80' : 'text-muted'}`}>{time(m.em)}</span>
                  </div>
                </li>
              ))}
              {busy && (
                <li className="text-sm text-muted" role="status">
                  Atendimento Reapta está digitando…
                </li>
              )}
            </ol>

            {error && (
              <div className="px-4">
                <Alert tone="error">{error}</Alert>
              </div>
            )}

            {ticket.status === 'aberto' && (
              <form ref={chatForm} onSubmit={send} className="flex items-end gap-2 border-t border-line p-4">
                <div className="min-w-0 flex-1">
                  <TextField
                    name="texto"
                    label="Escreva sua mensagem"
                    autoComplete="off"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>
                <Button type="submit" loading={busy} loadingText="Enviando…" icon={<Send aria-hidden className="size-5" />}>
                  Enviar
                </Button>
              </form>
            )}
          </section>
        )}
      </div>
    </div>
  )
}
