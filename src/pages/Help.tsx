import { ArrowRight, MessageCircleQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'
import { openAssistant } from '../components/assistant/events'
import { AccordionItem } from '../components/ui/Accordion'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { Button, ExternalButton } from '../components/ui/Button'
import { products } from '../data/catalog'
import { faqGroups } from '../data/faq'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'
import { policies } from './Policy'

/** "Trocas e devoluções" -> "trocas-e-devolucoes": id válido para aria-labelledby (sem espaço). */
const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')

/** Central de ajuda / FAQ (História 3.3): perguntas agrupadas por assunto. */
export default function Help() {
  useTitle('Ajuda e perguntas frequentes')
  const productFaq = products.filter((p) => p.faq.length)

  return (
    <div className="container-page py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Ajuda' }]} />
      <h1 className="mt-2">Como podemos ajudar?</h1>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {policies.map((p) => (
          <li key={p.slug}>
            <Link
              to={`/ajuda/${p.slug}`}
              className="card flex min-h-20 items-center justify-between gap-3 p-4 font-semibold text-ink no-underline hover:border-ink"
            >
              {p.title} <ArrowRight aria-hidden className="size-5 shrink-0" />
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-10">
          {faqGroups.map((g) => (
            <section key={g.titulo} aria-labelledby={`faq-${slugify(g.titulo)}`}>
              <h2 id={`faq-${slugify(g.titulo)}`} className="mb-2">
                {g.titulo}
              </h2>
              <div className="card px-5">
                {g.itens.map((item) => (
                  <AccordionItem key={item.pergunta} title={item.pergunta}>
                    {item.resposta}
                  </AccordionItem>
                ))}
              </div>
            </section>
          ))}
          {productFaq.length > 0 && (
            <section aria-labelledby="faq-produtos">
              <h2 id="faq-produtos" className="mb-2">
                Sobre produtos
              </h2>
              <div className="card px-5">
                {productFaq.flatMap((p) =>
                  p.faq.map((f) => (
                    <AccordionItem key={p.id + f.pergunta} title={`${f.pergunta} (${p.name})`}>
                      <p>{f.resposta}</p>
                      <Link to={`/produto/${p.slug}`} className="mt-2 inline-flex min-h-11 items-center font-semibold">
                        Ver produto
                      </Link>
                    </AccordionItem>
                  )),
                )}
              </div>
            </section>
          )}
        </div>

        <aside className="card h-fit space-y-3 bg-brand-soft p-5 lg:sticky lg:top-44">
          <h2 className="text-xl">Não achou a resposta?</h2>
          <p>Pergunte ao assistente ou fale com a equipe.</p>
          <Button onClick={() => openAssistant()} className="w-full" icon={<MessageCircleQuestion aria-hidden className="size-5" />}>
            Perguntar ao assistente
          </Button>
          <ExternalButton href={whatsappLink()} variant="secondary" className="w-full">
            Falar no WhatsApp
          </ExternalButton>
        </aside>
      </div>
    </div>
  )
}
