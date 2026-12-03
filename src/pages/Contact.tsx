import { Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button } from '../components/ui/Button'
import { Alert } from '../components/ui/Feedback'
import { SelectField, TextArea, TextField } from '../components/ui/Field'
import { products } from '../data/catalog'
import { company } from '../data/company'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'

/**
 * Contato (História 3.2). Sem servidor: o formulário monta a mensagem e abre
 * o WhatsApp da Reapta, onde o atendimento já acontece hoje.
 */
export default function Contact() {
  useTitle('Contato')
  const [errors, setErrors] = useState<{ nome?: string; mensagem?: string }>({})
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const nome = String(data.get('nome')).trim()
    const mensagem = String(data.get('mensagem')).trim()
    const produto = String(data.get('produto'))
    const found = {
      nome: nome ? undefined : 'Digite seu nome.',
      mensagem: mensagem.length >= 5 ? undefined : 'Escreva sua dúvida (pelo menos 5 letras).',
    }
    setErrors(found)
    if (found.nome || found.mensagem) {
      e.currentTarget.querySelector<HTMLElement>(`[name="${found.nome ? 'nome' : 'mensagem'}"]`)?.focus()
      return
    }
    const text = `Olá, Reapta! Meu nome é ${nome}.${produto ? ` Tenho uma dúvida sobre "${produto}".` : ''}\n\n${mensagem}`
    window.open(whatsappLink(text), '_blank', 'noopener')
    setSent(true)
  }

  const channels = [
    { icon: MessageCircle, label: 'WhatsApp', value: company.whatsappLabel, href: whatsappLink(), external: true },
    { icon: Phone, label: 'Telefone', value: company.telefone, href: company.telefoneHref },
    { icon: Mail, label: 'E-mail', value: company.email, href: `mailto:${company.email}` },
  ]

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Contato' }]} />
      <h1 className="mt-2">Fale com a Reapta</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">
        Não sabe se o produto serve para a sua situação? Conte para a equipe antes de comprar.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="canais" className="space-y-3">
          <h2 id="canais" className="sr-only">
            Canais de atendimento
          </h2>
          {channels.map(({ icon: Icon, label, value, href, external }) => (
            <a
              key={label}
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              className="card flex items-center gap-4 p-4 text-ink no-underline transition hover:border-ink"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft">
                <Icon aria-hidden className="size-6 text-brand-ink" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-muted">{label}</span>
                <span className="block font-semibold break-all">{value}</span>
              </span>
              {external && <span className="sr-only">(abre em nova aba)</span>}
            </a>
          ))}
          <div className="card flex gap-4 p-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft">
              <MapPin aria-hidden className="size-6 text-brand-ink" />
            </span>
            <address className="not-italic">
              <span className="block text-sm text-muted">Endereço</span>
              {company.endereco}
            </address>
          </div>
        </section>

        <section aria-labelledby="form-contato" className="card p-5 sm:p-6">
          <h2 id="form-contato" className="text-xl">
            Envie sua dúvida
          </h2>
          <p className="mt-1">
            Prefere conversar por aqui? <Link to="/suporte">Abra um atendimento com o suporte</Link> e acompanhe pelo protocolo.
          </p>
          <p className="mt-1 text-muted">Ao enviar, abrimos o WhatsApp com a mensagem pronta para você revisar.</p>
          <form noValidate onSubmit={submit} className="mt-5 space-y-4">
            <TextField name="nome" label="Seu nome" autoComplete="name" error={errors.nome} />
            <SelectField name="produto" label="Sobre qual produto?" optional defaultValue="">
              <option value="">Dúvida geral</option>
              {products.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
                </option>
              ))}
            </SelectField>
            <TextArea
              name="mensagem"
              label="Sua dúvida"
              hint="Ex.: a pessoa tem 1,60 m e usa cadeira de rodas; qual tamanho do cinto?"
              error={errors.mensagem}
            />
            <Button type="submit" icon={<Send aria-hidden className="size-5" />}>
              Enviar pelo WhatsApp
            </Button>
            {sent && <Alert tone="success">Mensagem pronta no WhatsApp. É só tocar em enviar por lá.</Alert>}
          </form>
        </section>
      </div>
    </div>
  )
}
