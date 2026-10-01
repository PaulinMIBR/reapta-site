import type { ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/ui/Breadcrumbs'
import { commerce, company } from '../data/company'
import { useTitle } from '../lib/useTitle'
import NotFound from './NotFound'

/** Páginas de política (texto da loja atual, reescrito em linguagem simples). */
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
    slug: 'trocas-e-devolucoes',
    title: 'Trocas e devoluções',
    body: (
      <>
        <p>Se o produto não atendeu ao que você esperava, você pode trocar ou pedir o dinheiro de volta.</p>
        <h2 className="mt-8">Troca</h2>
        <p className="mt-2">
          Escreva para <a href={`mailto:${company.email}`}>{company.email}</a> e envie o produto pelos Correios com “Frete a
          Cobrar”. Você pode trocar por outro produto. Se a troca for por defeito, enviamos o mesmo produto novo para você.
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
