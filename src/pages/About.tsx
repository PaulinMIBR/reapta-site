import { Eye, Gem, Target } from 'lucide-react'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { ButtonLink } from '../components/ui/Button'
import { company } from '../data/company'
import { useTitle } from '../lib/useTitle'

/** Texto institucional da loja atual (reapta.com.br/quem-somos), reorganizado. */
const values = [
  'Valorização do ser humano',
  'Igualdade e equidade',
  'Comprometimento',
  'Qualidade e excelência com foco na satisfação do cliente',
  'Visão de dono do negócio',
  'Criatividade',
  'Inclusão social',
]

export default function About() {
  useTitle('Quem somos')
  return (
    <>
      <div className="container-page py-6 lg:py-10">
        <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Quem somos' }]} />
        <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="text-sm font-semibold text-brand-ink">Quem somos</p>
            <h1 className="mt-2 text-[length:var(--text-display)] leading-[1.08] font-bold tracking-[-0.03em]">
              Revitalizar vidas com cuidado e praticidade.
            </h1>
          </div>
          <div className="space-y-4 text-lg">
            <p>
              A Reapta nasceu da experiência de {company.fundadora}, técnica em enfermagem e cuidadora de idosos. Ela quis transformar os
              desafios do cuidado em soluções que levassem conforto e qualidade de vida a quem cuida e a quem é cuidado.
            </p>
            <p>
              Cada peça é acompanhada de perto: da escolha dos materiais à montagem e à resposta final do cliente. Os produtos são pensados
              para idosos, cadeirantes, pessoas com mobilidade reduzida, crianças e profissionais da saúde.
            </p>
            <blockquote className="border-l-4 border-brand pl-5 text-xl font-medium">
              “O mundo seria melhor se a inclusão não fosse um pedido, mas algo tão presente quanto o ar que respiramos.”
            </blockquote>
          </div>
        </div>
      </div>

      <section aria-label="Missão, visão e valores" className="bg-surface py-14">
        <div className="container-page grid gap-4 md:grid-cols-3">
          <article className="card p-6">
            <Target aria-hidden className="size-8 text-brand-ink" />
            <h2 className="mt-3 text-xl">Missão</h2>
            <p className="mt-2 text-muted">
              Proporcionar mais qualidade de vida com produtos que favoreçam independência e segurança na locomoção, acomodação,
              alimentação, higiene, vestuário e na prática de exercícios e esportes.
            </p>
          </article>
          <article className="card p-6">
            <Eye aria-hidden className="size-8 text-brand-ink" />
            <h2 className="mt-3 text-xl">Visão</h2>
            <p className="mt-2 text-muted">
              Ser referência no cuidado à vida humana, buscando tecnologias assistivas para criar produtos que permitam inclusão,
              socialização e bem-estar.
            </p>
          </article>
          <article className="card p-6">
            <Gem aria-hidden className="size-8 text-brand-ink" />
            <h2 className="mt-3 text-xl">Valores</h2>
            <ul className="mt-2 space-y-1 text-muted">
              {values.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <div className="container-page flex flex-wrap gap-3 py-12">
        <ButtonLink to="/produtos">Conhecer os produtos</ButtonLink>
        <ButtonLink to="/contato" variant="secondary">
          Falar com a Reapta
        </ButtonLink>
      </div>
    </>
  )
}
