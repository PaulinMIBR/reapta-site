/*
 * THESIS: a home é uma pergunta que a família completa ("Procuro algo para ___"),
 *   não o banner-carrossel + grade de categorias de toda loja Nuvemshop.
 * OWN-WORLD: laranja #FF7A00 dono do hero e da faixa de medidas; canvas cinza de
 *   app; cards brancos raio 24px; uma faixa preta; Inter 800 apertada.
 * STORY: entende o que a Reapta resolve -> vê produtos reais da sua situação ->
 *   abre categoria, pergunta ao assistente ou chama no WhatsApp.
 * FIRST VIEWPORT: frase gigante cuja necessidade troca sozinha à
 *   esquerda, leque de 3 produtos reais à direita; ação principal preta.
 * FORM: referência "bem perto do Banco Inter" fixada pelo usuário (sem sorteio).
 */
import { ArrowLeft, ArrowRight, HeartHandshake, MessageCircle, MessageCircleQuestion, Truck } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { openAssistant } from '../components/assistant/events'
import { useStore } from '../context/StoreContext'
import { ProductCard } from '../components/product/ProductCard'
import { ExternalButton } from '../components/ui/Button'
import { SafeImage } from '../components/ui/SafeImage'
import { categories, featured, minPrice, products, productsIn } from '../data/catalog'
import { commerce, company } from '../data/company'
import { needs } from '../data/needs'
import { reply } from '../lib/assistant'
import { asset, formatPrice, plural } from '../lib/format'
import { useTitle } from '../lib/useTitle'
import { whatsappLink } from '../lib/whatsapp'
import type { Product } from '../types'

/* ---------------- Hero: "Procuro algo para ___" ---------------- */

type Slot = { tilt: string; pos: string; delay: string }

/** Posição das cartas conforme a quantidade de produtos da situação (algumas categorias têm só 2). */
const FAN: Record<number, Slot[]> = {
  3: [
    { tilt: '-2deg', pos: 'left-1/2 top-2 z-20 w-[52%] -translate-x-1/2', delay: '40ms' },
    { tilt: '-8deg', pos: 'left-0 top-16 z-10 w-[40%]', delay: '140ms' },
    { tilt: '8deg', pos: 'right-0 top-20 z-10 w-[40%]', delay: '220ms' },
  ],
  2: [
    { tilt: '-5deg', pos: 'left-[4%] top-8 z-10 w-[48%]', delay: '40ms' },
    { tilt: '5deg', pos: 'right-[4%] top-4 z-20 w-[48%]', delay: '140ms' },
  ],
  1: [{ tilt: '-2deg', pos: 'left-1/2 top-2 z-20 w-[56%] -translate-x-1/2', delay: '40ms' }],
}

function FanCard({ product, slot: f }: { product: Product; slot: Slot }) {
  return (
    <li className={`absolute ${f.pos}`}>
      <Link
        to={`/produto/${product.slug}`}
        tabIndex={-1}
        aria-hidden
        style={{ '--tilt': f.tilt, animationDelay: f.delay } as CSSProperties}
        className="block animate-deal rounded-[28px] bg-white p-2.5 text-ink no-underline shadow-[var(--shadow-lift)] transition-[translate] duration-300 hover:-translate-y-2"
      >
        <span className="block overflow-hidden rounded-[20px] bg-canvas">
          <SafeImage
            src={product.imagens[0].src}
            small={product.imagens[0].srcPequena}
            sizes="(max-width: 640px) 50vw, 280px"
            alt=""
            width={640}
            height={640}
            loading="eager"
            className="aspect-square w-full object-contain p-3 mix-blend-multiply"
          />
        </span>
        <span className="flex items-end justify-between gap-2 px-1.5 pt-2.5 pb-1">
          <span className="line-clamp-2 text-xs leading-tight font-semibold sm:text-sm">{product.name}</span>
          <span className="shrink-0 rounded-full bg-brand px-2 py-0.5 text-xs font-bold sm:text-sm">{formatPrice(minPrice(product))}</span>
        </span>
      </Link>
    </li>
  )
}

const ROTATE_MS = 4200

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function NeedFinder() {
  const [index, setIndex] = useState(0)
  // A troca só pausa enquanto o foco do teclado está dentro do hero.
  const [focused, setFocused] = useState(false)
  // "Pausar animações" no painel de acessibilidade para a troca de vez (WCAG 2.2.2).
  const { prefs } = useStore()
  const stopped = prefs.pausarAnimacoes
  const running = !focused && !stopped
  const [reduced] = useState(prefersReducedMotion)
  const next = () => setIndex((i) => (i + 1) % needs.length)

  // Normalmente quem avança a frase é o fim da barra de progresso (sempre em sincronia).
  // Com "reduzir movimento" não há barra animada: um timer simples troca a frase.
  useEffect(() => {
    if (!reduced || !running) return
    const id = window.setInterval(next, ROTATE_MS)
    return () => window.clearInterval(id)
  }, [reduced, running])

  const need = needs[index]
  const fan = productsIn(need.categoria)
    .filter((p) => p.imagens.length)
    .slice(0, 3)

  return (
    <section
      aria-labelledby="hero-titulo"
      className="relative overflow-hidden bg-brand text-ink"
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
    >
      {/* Foto real de cuidado em 15%: textura sem roubar contraste (texto preto continua acima de 4,5:1). */}
      <img
        src={asset('brand/hero-cuidado.webp')}
        alt=""
        aria-hidden
        className="hero-fundo pointer-events-none absolute inset-0 size-full object-cover opacity-15 mix-blend-multiply blur-[2px] grayscale"
      />
      <div aria-hidden className="pointer-events-none absolute -right-48 -bottom-72 size-[46rem] rounded-full bg-[#ff8a1f]/60" />

      <div className="container-page relative grid items-center gap-10 pt-10 pb-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-12 lg:pt-16 lg:pb-28 xl:gap-16">
        <div className="min-w-0 animate-rise">
          <h1
            id="hero-titulo"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-1.5 text-sm font-semibold tracking-normal text-white"
          >
            <HeartHandshake aria-hidden className="size-4 text-brand" /> Reapta · roupas e acessórios adaptados
          </h1>

          {/* Leitor de tela recebe a frase completa uma vez, sem anúncio a cada troca. */}
          <p className="sr-only">Produtos para: {needs.map((n) => n.frase).join('; ')}.</p>

          <p aria-hidden className="mt-7 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
            Procuro algo para
          </p>

          {/* Cartão preto: único fundo com contraste alto sobre o laranja (branco 16:1, laranja 6,3:1).
              Todas as frases ficam empilhadas na mesma célula: a maior define o tamanho do
              cartão, então nada pula quando a frase troca. */}
          <div
            aria-hidden
            className="mt-3 w-full max-w-[38rem] -rotate-1 rounded-[28px] bg-ink px-6 pt-5 pb-6 text-white shadow-[0_24px_40px_-20px_rgb(31_31_31/0.75)] sm:px-8 sm:pt-6 sm:pb-7"
          >
            <div className="grid text-[length:var(--text-hero)] leading-[1.02] font-extrabold tracking-[-0.045em] text-balance">
              {needs.map((n, i) => {
                const [antes, depois] = capitalize(n.frase).split(n.destaque)
                return (
                  <p key={n.id} className={`self-center [grid-area:1/1] ${i === index ? 'animate-swap' : 'invisible'}`}>
                    {antes}
                    <span className="text-brand">{n.destaque}</span>
                    {depois}
                  </p>
                )
              })}
            </div>
            {!reduced && !stopped && (
              <div className="mt-5 h-1.5 w-24 overflow-hidden rounded-full bg-white/15">
                <span
                  key={index}
                  onAnimationEnd={next}
                  style={{ animationDuration: `${ROTATE_MS}ms`, animationPlayState: running ? 'running' : 'paused' }}
                  className="block h-full origin-left animate-progress rounded-full bg-brand"
                />
              </div>
            )}
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-3 gap-y-2">
            <Link
              to={`/categoria/${need.categoria}`}
              className="inline-flex min-h-14 items-center gap-2 rounded-[var(--radius-control)] bg-white px-6 text-lg font-semibold text-ink no-underline shadow-[0_10px_24px_-12px_rgb(31_31_31/0.5)] transition hover:bg-brand-soft active:scale-[0.98]"
            >
              Ver produtos<span className="sr-only"> para {need.frase}</span> <ArrowRight aria-hidden className="size-5" />
            </Link>
            <button
              type="button"
              onClick={() => openAssistant()}
              className="inline-flex min-h-14 items-center gap-2 rounded-[var(--radius-control)] px-3 text-lg font-semibold underline decoration-2 underline-offset-4 transition hover:bg-black/10"
            >
              <MessageCircleQuestion aria-hidden className="size-5" /> Prefiro descrever
            </button>
          </div>
        </div>

        <div aria-hidden className="relative mx-auto w-full max-w-[32rem] lg:mr-0">
          {/* key: cada troca de frase "redistribui" as cartas e a animação roda de novo */}
          <ul key={need.id} className="relative h-[18rem] sm:h-[24rem] lg:h-[26rem]">
            {fan.map((p, i) => (
              <FanCard key={p.id} product={p} slot={FAN[fan.length][i]} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Compromissos (cartão que sobe sobre o hero) ---------------- */

const promises = [
  { icon: HeartHandshake, title: 'Criado por quem cuida', text: `Idealizado por ${company.fundadora}, técnica em enfermagem.` },
  { icon: Truck, title: `Frete grátis acima de ${formatPrice(commerce.freteGratisAcima)}`, text: 'Entregamos em todo o Brasil.' },
  { icon: MessageCircle, title: 'Tire a dúvida antes', text: `WhatsApp ${company.whatsappLabel}.` },
]

function Promises() {
  return (
    <section aria-label="Por que comprar na Reapta" className="container-page relative z-10 -mt-10">
      <ul className="grid gap-px overflow-hidden rounded-[var(--radius-card)] bg-line shadow-[var(--shadow-lift)] md:grid-cols-3">
        {promises.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-4 bg-white p-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft">
              <Icon aria-hidden className="size-6 text-brand-ink" />
            </span>
            <span>
              <span className="block font-bold">{title}</span>
              <span className="block text-sm text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------- Categorias em mosaico ---------------- */

function Categories() {
  // Mosaico de 4 colunas sem buracos: a maior categoria ocupa 2x2, a segunda 2x1, as outras 6 são 1x1.
  const sorted = [...categories].sort((a, b) => productsIn(b.slug).length - productsIn(a.slug).length)
  const [big, wide] = sorted
  const ordered = [big, wide, ...categories.filter((c) => c !== big && c !== wide)]

  return (
    <section aria-labelledby="categorias" className="-mt-16 bg-canvas pt-32 pb-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="categorias" className="section-title max-w-xl">
            Tudo o que a Reapta faz, por categoria
          </h2>
          <Link to="/produtos" className="inline-flex min-h-11 items-center gap-1 font-semibold">
            Ver os {products.length} produtos <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {ordered.map((c) => {
            const list = productsIn(c.slug).filter((p) => p.imagens.length)
            const size = c === big ? 'big' : c === wide ? 'wide' : 'small'
            const photos = list.slice(0, size === 'big' ? 4 : size === 'wide' ? 3 : 1)
            return (
              <li key={c.slug} className={size === 'big' ? 'col-span-2 lg:row-span-2' : size === 'wide' ? 'col-span-2' : ''}>
                <Link
                  to={`/categoria/${c.slug}`}
                  className={`group flex h-full flex-col rounded-[var(--radius-card)] p-4 text-ink no-underline transition duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] sm:p-5 ${size === 'big' ? 'bg-ink text-white' : 'bg-white'}`}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span>
                      <span
                        className={`block leading-tight font-bold tracking-[-0.02em] ${size === 'big' ? 'text-2xl text-white sm:text-3xl' : 'text-lg sm:text-xl'}`}
                      >
                        {c.name}
                      </span>
                      <span className={`mt-1 block text-sm ${size === 'big' ? 'text-white/75' : 'text-muted'}`}>
                        {plural(productsIn(c.slug).length, 'produto', 'produtos')}
                      </span>
                    </span>
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-full transition group-hover:bg-brand group-hover:text-ink ${size === 'big' ? 'bg-white/15' : 'bg-canvas'}`}
                    >
                      <ArrowRight aria-hidden className="size-5" />
                    </span>
                  </span>
                  <span
                    className={`mt-4 grid flex-1 items-end gap-2 ${size === 'big' ? 'grid-cols-2' : size === 'wide' ? 'grid-cols-3' : ''}`}
                  >
                    {photos.map((p) => (
                      <span key={p.id} className={size === 'big' ? 'overflow-hidden rounded-2xl bg-white' : ''}>
                        <SafeImage
                          src={p.imagens[0].src}
                          small={p.imagens[0].srcPequena}
                          alt=""
                          width={320}
                          height={320}
                          className="aspect-square w-full object-contain transition duration-500 ease-[var(--ease-out-expo)] group-hover:scale-105"
                        />
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/* ---------------- Trilho de destaques ---------------- */

function FeaturedRail() {
  const rail = useRef<HTMLUListElement>(null)
  const scroll = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: 'smooth' })
  const arrow = 'grid size-12 place-items-center rounded-full bg-canvas text-ink transition hover:bg-ink hover:text-white'

  return (
    <section aria-labelledby="destaques" className="py-20">
      <div className="container-page flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="destaques" className="section-title">
            Em promoção e mais versáteis
          </h2>
          <p className="mt-2 text-lg text-muted">Itens com desconto na loja e os que servem para mais de uma necessidade.</p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} className={arrow} aria-label="Ver produtos anteriores">
            <ArrowLeft aria-hidden className="size-5" />
          </button>
          <button type="button" onClick={() => scroll(1)} className={arrow} aria-label="Ver mais produtos">
            <ArrowRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <ul
        ref={rail}
        className="container-page mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pt-2 pb-4"
        aria-label="Produtos em destaque (role para o lado)"
      >
        {featured.map((p) => (
          <li key={p.id} className="w-[min(16rem,70vw)] shrink-0 snap-start">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------- Faixa de medidas com fita métrica ---------------- */

/** Fita métrica desenhada em CSS: marca de 1 cm a cada 48px, meio centímetro e milímetros. */
function TapeMeasure() {
  return (
    <div
      aria-hidden
      className="relative -mx-8 h-20 -rotate-2 overflow-hidden border-y-2 border-ink bg-[#fff3c4] shadow-[0_16px_28px_-16px_rgb(31_31_31/0.6)]"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(90deg, var(--color-ink) 0 2px, transparent 2px 48px), repeating-linear-gradient(90deg, var(--color-ink) 0 1.5px, transparent 1.5px 24px), repeating-linear-gradient(90deg, var(--color-ink) 0 1px, transparent 1px 4.8px)',
          backgroundSize: '100% 46%, 100% 32%, 100% 18%',
          backgroundRepeat: 'repeat-x',
        }}
      />
      {Array.from({ length: 50 }, (_, n) => (
        <span key={n} className="absolute bottom-2 text-sm font-bold tabular-nums" style={{ left: n * 48 + 5 }}>
          {n}
        </span>
      ))}
    </div>
  )
}

function SizeBand() {
  return (
    <section aria-labelledby="tamanho" className="overflow-hidden bg-brand pt-14 pb-20">
      <TapeMeasure />
      <div className="container-page mt-14 grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <div>
          <h2 id="tamanho" className="section-title">
            Medir antes evita trocar depois.
          </h2>
          <p className="mt-4 max-w-xl text-lg font-medium">
            Tamanho errado é o motivo mais comum de troca. Toda página de produto tem a tabela de medidas. Ficou entre dois tamanhos? Mande
            a medida e a equipe indica o certo.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <Link
            to="/ajuda/como-medir"
            className="inline-flex min-h-14 items-center rounded-[var(--radius-control)] bg-white px-6 text-lg font-semibold text-ink no-underline transition hover:bg-brand-soft active:scale-[0.98]"
          >
            Ver como medir
          </Link>
          <ExternalButton
            href={whatsappLink('Olá, Reapta! Quero ajuda para escolher o tamanho de um produto.')}
            variant="dark"
            className="min-h-14 text-lg"
            icon={<MessageCircle aria-hidden className="size-5" />}
          >
            Mandar a medida
          </ExternalButton>
        </div>
      </div>
    </section>
  )
}

/* ---------------- História (faixa preta) ---------------- */

function Story() {
  return (
    <section aria-labelledby="historia" className="bg-ink py-20 text-white">
      <div className="container-page grid gap-6 lg:grid-cols-[auto_1fr] lg:gap-14">
        <span aria-hidden className="text-[8rem] leading-[0.75] font-extrabold text-brand lg:text-[11rem]">
          “
        </span>
        <div>
          <h2 id="historia" className="sr-only">
            A história da Reapta
          </h2>
          <p className="max-w-3xl text-[length:var(--text-section)] leading-[1.15] font-bold tracking-[-0.03em] text-balance text-white">
            O mundo seria melhor se a inclusão não fosse um pedido, mas algo tão presente quanto o ar que respiramos.
          </p>
          <p className="mt-6 max-w-2xl text-lg text-white/80">
            A Reapta nasceu da rotina de {company.fundadora}, técnica em enfermagem e cuidadora de idosos, para transformar os desafios do
            cuidado em produtos de conforto e segurança.
          </p>
          <Link to="/quem-somos" className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-brand">
            Conheça a história <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Assistente: prova com resposta real ---------------- */

const SAMPLE_QUESTION = 'cinto para não escorregar da cadeira'

function AssistantProof() {
  // Resposta calculada de verdade pelo mesmo motor do assistente.
  const answer = reply(SAMPLE_QUESTION)
  return (
    <section aria-labelledby="assistente" className="py-20">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="assistente" className="section-title">
            Não sabe o nome do produto? Descreva a situação.
          </h2>
          <p className="mt-4 max-w-lg text-lg text-muted">
            O Assistente Reapta entende frases do dia a dia e responde só com produtos que existem no catálogo. Quando não tem certeza,
            passa para a equipe no WhatsApp.
          </p>
          <button
            type="button"
            onClick={() => openAssistant()}
            className="mt-7 inline-flex min-h-14 items-center gap-2 rounded-[var(--radius-control)] bg-brand px-6 text-lg font-semibold text-ink transition hover:bg-[#ff8f26] active:scale-[0.98]"
          >
            <MessageCircleQuestion aria-hidden className="size-5" /> Fazer uma pergunta
          </button>
        </div>

        <figure className="rounded-[32px] bg-canvas p-5 sm:p-8">
          <figcaption className="sr-only">Exemplo de conversa com o assistente</figcaption>
          <div className="space-y-4" aria-hidden>
            <p className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-ink px-5 py-3 text-white">{SAMPLE_QUESTION}</p>
            <div className="max-w-[92%] rounded-3xl rounded-bl-md bg-white p-4 shadow-[var(--shadow-card)]">
              <p>{answer.text}</p>
              <ul className="mt-3 space-y-2">
                {answer.products?.slice(0, 2).map((p) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-2xl bg-canvas p-2">
                    <SafeImage
                      src={p.imagens[0]?.src}
                      small={p.imagens[0]?.srcPequena}
                      sizes="56px"
                      alt=""
                      width={56}
                      height={56}
                      className="size-14 rounded-xl object-contain mix-blend-multiply"
                    />
                    <span className="min-w-0 text-sm">
                      <span className="line-clamp-1 font-semibold">{p.name}</span>
                      <span className="text-muted">{formatPrice(minPrice(p))}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <button
            type="button"
            onClick={() => openAssistant(SAMPLE_QUESTION)}
            className="mt-5 inline-flex min-h-11 items-center gap-1 font-semibold text-brand-ink underline underline-offset-4"
          >
            Testar esta pergunta <ArrowRight aria-hidden className="size-4" />
          </button>
        </figure>
      </div>
    </section>
  )
}

export default function Home() {
  useTitle('')
  return (
    <>
      <NeedFinder />
      <Promises />
      <Categories />
      <FeaturedRail />
      <SizeBand />
      <Story />
      <AssistantProof />
    </>
  )
}
