import { ArrowRight, ChevronDown, HeartHandshake, MessageCircle, MessageCircleQuestion, Ruler, Truck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { openAssistant } from '../components/assistant/events'
import { ProductGrid } from '../components/product/ProductCard'
import { ButtonLink, ExternalButton } from '../components/ui/Button'
import { SafeImage } from '../components/ui/SafeImage'
import { categories, categoryInfo, featured, minPrice, productsIn } from '../data/catalog'
import { commerce, company } from '../data/company'
import { needs } from '../data/needs'
import { formatPrice, plural } from '../lib/format'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'

/**
 * Hero = "Comece pela necessidade". A entrevista mostrou que a dúvida nº 1 é
 * "esse produto resolve a minha situação?". Então a primeira coisa do site é
 * uma frase que o cliente completa, com prévia real dos produtos.
 */
function NeedFinder() {
  const navigate = useNavigate()
  const [needId, setNeedId] = useState(needs[0].id)
  const need = needs.find((n) => n.id === needId)!
  const items = productsIn(need.categoria)
  const preview = items.filter((p) => p.imagens.length).slice(0, 3)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    navigate(`/categoria/${need.categoria}`)
  }

  return (
    <section aria-labelledby="hero-titulo" className="on-brand overflow-hidden bg-brand text-ink">
      <div className="container-page grid items-center gap-10 py-10 lg:grid-cols-[1.25fr_1fr] lg:py-16">
        <div>
          <h1 id="hero-titulo" className="text-base font-semibold tracking-normal">
            Reapta · roupas e acessórios adaptados
          </h1>
          <form onSubmit={submit} className="mt-5">
            <label htmlFor="necessidade" className="block text-[length:var(--text-display)] leading-[1.08] font-bold tracking-[-0.03em]">
              Procuro algo para
            </label>
            {/* O texto grande é só visual; quem recebe toque, teclado e leitor de tela é o <select> nativo por cima. */}
            <div className="relative mt-1 rounded-md focus-within:outline-3 focus-within:outline-offset-4 focus-within:outline-ink">
              <span
                aria-hidden
                className="block text-[length:var(--text-display)] leading-[1.12] font-bold tracking-[-0.03em] text-ink"
              >
                <span className="box-decoration-clone underline decoration-white decoration-[0.09em] underline-offset-[0.18em]">{need.frase}</span>
                <ChevronDown className="ml-2 inline size-[0.8em] align-[-0.08em] text-ink" />
              </span>
              <select
                id="necessidade"
                value={needId}
                onChange={(e) => setNeedId(e.target.value)}
                className="absolute inset-0 size-full cursor-pointer appearance-none opacity-0"
              >
                {needs.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.frase}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-14 items-center gap-2 rounded-[var(--radius-control)] bg-ink px-6 text-lg font-semibold text-white transition hover:bg-black active:scale-[0.98]"
              >
                Ver {plural(items.length, 'solução', 'soluções')} <ArrowRight aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => openAssistant()}
                className="inline-flex min-h-14 items-center gap-2 rounded-[var(--radius-control)] border-2 border-ink px-5 text-lg font-semibold transition hover:bg-black/10"
              >
                <MessageCircleQuestion aria-hidden className="size-5" /> Descrever com minhas palavras
              </button>
            </div>
          </form>
        </div>

        <div aria-live="polite" className="relative">
          <p className="sr-only">
            {plural(items.length, 'produto', 'produtos')} para {need.frase}.
          </p>
          <ul aria-hidden className="grid grid-cols-3 gap-3 lg:grid-cols-2">
            {preview.map((p, i) => (
              <li
                key={p.id}
                className={`overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)] ${i === 0 ? 'lg:col-span-2' : ''}`}
              >
                <Link to={`/produto/${p.slug}`} tabIndex={-1} className="block text-ink no-underline">
                  <SafeImage
                    src={p.imagens[0].src}
                    alt=""
                    width={640}
                    height={640}
                    className={`w-full object-contain p-3 ${i === 0 ? 'aspect-square lg:aspect-[16/9]' : 'aspect-square lg:aspect-[16/10]'}`}
                  />
                  <span className={`block border-t border-line px-3 py-2 text-sm ${i === 0 ? '' : 'max-lg:hidden'}`}>
                    <span className="line-clamp-1 font-medium">{p.name}</span>
                    <span className="text-muted">{formatPrice(minPrice(p))}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const promises = [
  { icon: HeartHandshake, title: 'Criado por quem cuida', text: `Produtos idealizados por ${company.fundadora}, técnica em enfermagem e cuidadora de idosos.` },
  { icon: Truck, title: `Frete grátis acima de ${formatPrice(commerce.freteGratisAcima)}`, text: 'Enviamos para todo o Brasil.' },
  { icon: MessageCircle, title: 'Dúvida antes de comprar?', text: `A equipe responde no WhatsApp ${company.whatsappLabel}.` },
]

export default function Home() {
  useTitle('')
  return (
    <>
      <NeedFinder />

      <section aria-label="Por que comprar na Reapta" className="border-b border-line">
        <ul className="container-page grid gap-6 py-8 md:grid-cols-3">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-soft">
                <Icon aria-hidden className="size-6 text-brand-ink" />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="categorias" className="container-page py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="categorias">Categorias</h2>
            <p className="mt-1 text-muted">Todos os {categories.length} grupos de produtos da Reapta.</p>
          </div>
          <Link to="/produtos" className="inline-flex min-h-11 items-center gap-1 font-semibold">
            Ver todos os produtos <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => {
            const list = productsIn(c.slug)
            const cover = list.find((p) => p.imagens.length)
            return (
              <li key={c.slug}>
                <Link
                  to={`/categoria/${c.slug}`}
                  className="card group flex h-full items-center gap-4 p-3 text-ink no-underline transition hover:border-ink"
                >
                  <SafeImage src={cover?.imagens[0].src} alt="" width={96} height={96} className="size-20 shrink-0 rounded-[var(--radius-control)] bg-surface object-contain p-1" />
                  <span className="min-w-0">
                    <span className="block font-semibold group-hover:underline">{c.name}</span>
                    <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{categoryInfo[c.slug]?.resumo}</span>
                    <span className="mt-1 block text-sm font-medium text-brand-ink">{plural(list.length, 'produto', 'produtos')}</span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="destaques" className="bg-surface py-14">
        <div className="container-page">
          <h2 id="destaques">Produtos em destaque</h2>
          <p className="mt-1 text-muted">Promoções da loja e os itens que servem para mais de uma necessidade.</p>
          <div className="mt-6">
            <ProductGrid products={featured} />
          </div>
        </div>
      </section>

      <section aria-labelledby="tamanho" className="container-page py-14">
        <div className="grid items-center gap-8 rounded-[var(--radius-card)] bg-brand-soft p-6 sm:p-10 lg:grid-cols-[auto_1fr_auto]">
          <span className="grid size-16 place-items-center rounded-full bg-white">
            <Ruler aria-hidden className="size-8 text-brand-ink" />
          </span>
          <div>
            <h2 id="tamanho">Na dúvida sobre o tamanho?</h2>
            <p className="mt-2 max-w-2xl text-ink">
              Cada produto tem a sua tabela de medidas. Meça com uma fita métrica e compare antes de escolher. Se ficar entre dois
              tamanhos, mande a medida para a equipe: a Reapta indica o certo e você evita a troca.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to="/categoria/luvas-inclusivas" variant="secondary">
              Ver luvas e medidas
            </ButtonLink>
            <ExternalButton href={whatsappLink('Olá, Reapta! Quero ajuda para escolher o tamanho de um produto.')} variant="dark" icon={<MessageCircle aria-hidden className="size-5" />}>
              Perguntar no WhatsApp
            </ExternalButton>
          </div>
        </div>
      </section>

      <section aria-labelledby="historia" className="container-page pb-4">
        <div className="grid gap-8 border-t border-line pt-14 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="historia" className="text-[2rem] leading-tight">
            Nasceu da rotina de quem cuida.
          </h2>
          <div className="space-y-4 text-lg">
            <p>
              A Reapta foi criada por {company.fundadora}, técnica em enfermagem e cuidadora de idosos, para transformar os
              desafios do cuidado em produtos que tragam conforto, segurança e qualidade de vida.
            </p>
            <p className="text-muted">
              Cada peça é acompanhada de perto, da escolha do material à montagem e à resposta do cliente.
            </p>
            <Link to="/quem-somos" className="inline-flex min-h-11 items-center gap-1 font-semibold">
              Conheça a história da Reapta <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
