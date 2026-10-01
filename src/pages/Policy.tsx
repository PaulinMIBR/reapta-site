import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { commerce, company } from '../data/company'
import { useTitle } from '../lib/useTitle'
import NotFound from './NotFound'

/** Páginas de política (texto da loja atual, reescrito em linguagem simples). */
const glossary: [string, string][] = [
  ['Acamado', 'Pessoa que passa a maior parte do tempo deitada na cama.'],
  ['Coletor de urina / sonda vesical', 'Tubo que leva a urina da bexiga para uma bolsa coletora.'],
  [
    'Contenção mecânica',
    'Uso de faixas ou cintos para limitar movimentos e evitar que a pessoa se machuque ou retire sondas. Deve ser indicada e acompanhada por um profissional de saúde.',
  ],
  ['Contensor', 'Peça que mantém uma parte do corpo (pés, pernas, quadril) na posição, dando estabilidade na cadeira.'],
  ['Home care', 'Cuidado de saúde feito em casa.'],
  ['Impermeável', 'Que não deixa líquido passar.'],
  [
    'Preensão palmar',
    'Capacidade de fechar a mão para segurar objetos. As luvas de preensão ajudam quem tem pouca força ou pouco movimento nas mãos.',
  ],
  ['Tetraplegia', 'Paralisia que atinge braços e pernas.'],
  ['Transferência', 'Mudar a pessoa de lugar, por exemplo da cama para a cadeira de rodas.'],
]

// eslint-disable-next-line react-refresh/only-export-components
export const policies: { slug: string; title: string; body: ReactNode }[] = [
  {
    slug: 'como-comprar',
    title: 'Como comprar',
    body: (
      <ol className="list-decimal space-y-3 pl-6">
        <li>Encontre o produto pela busca, pelas categorias ou pelo Assistente Reapta.</li>
        <li>Na página do produto, confira para quem ele é indicado e a tabela de medidas.</li>
        <li>Escolha o tamanho ou modelo e toque em “Adicionar ao carrinho”.</li>
        <li>No carrinho, informe o CEP para ver o frete e o prazo.</li>
        <li>Toque em “Finalizar compra”, preencha seus dados e escolha Pix, boleto ou cartão.</li>
        <li>Ficou com dúvida em qualquer etapa? Fale no WhatsApp {company.whatsappLabel}.</li>
      </ol>
    ),
  },
  {
    slug: 'como-medir',
    title: 'Como medir',
    body: (
      <>
        <p>Tamanho errado é o motivo mais comum de troca. Medir antes leva dois minutos.</p>
        <h2 className="mt-8">Do que você precisa</h2>
        <ul className="mt-2 list-disc space-y-2 pl-6">
          <li>Uma fita métrica de costura (a de pano, que dobra).</li>
          <li>A tabela de medidas que fica na página de cada produto.</li>
        </ul>
        <h2 className="mt-8">Cintos e coletes para cadeira de rodas</h2>
        <p className="mt-2">
          Meça com a fita a <strong>cintura da pessoa e a cadeira de rodas juntas</strong>, dando a volta completa, como o cinto vai ficar
          preso. Compare o número com a tabela: cada tamanho diz até quantos centímetros ele ajusta.
        </p>
        <h2 className="mt-8">Luvas e outros produtos</h2>
        <p className="mt-2">Confira as medidas informadas na página do produto. Se a página não tiver tabela, pergunte antes de comprar.</p>
        <h2 className="mt-8">Ficou entre dois tamanhos?</h2>
        <p className="mt-2">
          Mande a medida pelo WhatsApp {company.whatsappLabel} dizendo qual é o produto. A equipe indica o tamanho certo.
        </p>
      </>
    ),
  },
  {
    slug: 'glossario',
    title: 'Glossário',
    body: (
      <>
        <p>O que querem dizer as palavras técnicas que aparecem nos produtos.</p>
        <dl className="mt-6 divide-y divide-line">
          {glossary.map(([termo, explicacao]) => (
            <div key={termo} className="py-4">
              <dt className="font-bold">{termo}</dt>
              <dd className="mt-1 text-muted">{explicacao}</dd>
            </div>
          ))}
        </dl>
      </>
    ),
  },
  {
    slug: 'trocas-e-devolucoes',
    title: 'Trocas e devoluções',
    body: (
      <>
        <p>Se o produto não atendeu ao que você esperava, você pode trocar ou pedir o dinheiro de volta.</p>
        <h2 className="mt-8">Troca</h2>
        <p className="mt-2">
          Escreva para <a href={`mailto:${company.email}`}>{company.email}</a> e envie o produto pelos Correios com “Frete a Cobrar”. Você
          pode trocar por outro produto. Se a troca for por defeito, enviamos o mesmo produto novo para você.
        </p>
        <h2 className="mt-8">Dinheiro de volta</h2>
        <p className="mt-2">Você tem até {commerce.prazoArrependimento} dias, contados da compra, para pedir a devolução do valor.</p>
        <h2 className="mt-8">Produto danificado</h2>
        <p className="mt-2">Avise a Reapta pelo e-mail ou WhatsApp {company.whatsappLabel}. Enviamos um novo.</p>
      </>
    ),
  },
  {
    slug: 'politica-de-venda',
    title: 'Política de venda',
    body: (
      <ul className="list-disc space-y-3 pl-6">
        <li>O pedido é preparado em {commerce.prazoProcessamento}.</li>
        <li>A entrega leva, em geral, {commerce.prazoEntrega}.</li>
        <li>Produtos sob encomenda têm prazo de produção informado na página do produto.</li>
        <li>Frete grátis para compras acima de R$ {commerce.freteGratisAcima}.</li>
        <li>
          {company.razao} — CNPJ {company.cnpj}.
        </li>
      </ul>
    ),
  },
]

export default function Policy() {
  const { slug } = useParams()
  const policy = policies.find((p) => p.slug === slug)
  useTitle(policy?.title ?? 'Página não encontrada')
  if (!policy) return <NotFound />
  return (
    <div className="container-page max-w-3xl py-6 lg:py-10">
      <Breadcrumbs items={[{ label: 'Início', to: '/' }, { label: 'Ajuda', to: '/ajuda' }, { label: policy.title }]} />
      <h1 className="mt-2 mb-6">{policy.title}</h1>
      <div className="text-lg">{policy.body}</div>
    </div>
  )
}
