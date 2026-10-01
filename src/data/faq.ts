import { commerce, company } from './company'

export interface FaqItem {
  pergunta: string
  resposta: string
}

/**
 * Perguntas frequentes (História 3.3). Base: página de FAQ da loja atual,
 * trocas e devoluções, política de venda e a entrevista com a Reapta.
 * As perguntas de cada produto ficam no próprio produto (catalog.json).
 */
export const faqGroups: { titulo: string; itens: FaqItem[] }[] = [
  {
    titulo: 'Escolha do produto',
    itens: [
      {
        pergunta: 'Como sei se o produto serve para a minha situação?',
        resposta: `Cada página de produto mostra para quem ele é indicado, medidas e material. Se ainda tiver dúvida, fale com a equipe pelo WhatsApp ${company.whatsappLabel} antes de comprar: a Reapta ajuda a escolher.`,
      },
      {
        pergunta: 'Como escolho o tamanho certo?',
        resposta:
          'Use a tabela de medidas da página do produto. Meça a pessoa (ou a cadeira) com fita métrica e compare com a medida de cada tamanho. Se ficar entre dois tamanhos, mande a medida pelo WhatsApp que a equipe indica o melhor.',
      },
      {
        pergunta: 'Vocês fazem tamanho especial?',
        resposta: 'Alguns produtos podem ser feitos sob encomenda. Fale com a equipe informando o produto e as medidas.',
      },
    ],
  },
  {
    titulo: 'Compra e pagamento',
    itens: [
      {
        pergunta: 'Quais formas de pagamento posso usar?',
        resposta: 'As formas de pagamento disponíveis aparecem no fechamento do pedido: Pix, cartão de crédito e boleto.',
      },
      {
        pergunta: 'Clínicas e instituições podem pedir orçamento?',
        resposta: `Sim. Para compras em quantidade, envie a lista de produtos e tamanhos pelo WhatsApp ${company.whatsappLabel} ou pelo e-mail ${company.email}.`,
      },
    ],
  },
  {
    titulo: 'Entrega',
    itens: [
      { pergunta: 'Vocês entregam para todo o Brasil?', resposta: 'Sim, enviamos para todo o país.' },
      {
        pergunta: 'Qual é o custo de envio?',
        resposta: `O frete é grátis em compras acima de R$ ${commerce.freteGratisAcima}. Abaixo disso, o valor aparece no carrinho depois que você informa o CEP.`,
      },
      {
        pergunta: 'Quanto tempo leva para chegar?',
        resposta: `O pedido é preparado em ${commerce.prazoProcessamento}. A entrega leva, em geral, ${commerce.prazoEntrega}. Produtos sob encomenda têm prazo próprio, informado na página do produto.`,
      },
    ],
  },
  {
    titulo: 'Trocas e devoluções',
    itens: [
      {
        pergunta: 'Qual o prazo para desistir da compra?',
        resposta: `Você tem até ${commerce.prazoArrependimento} dias após a compra para pedir o estorno do pagamento.`,
      },
      {
        pergunta: 'Como faço uma troca?',
        resposta: `Escreva para ${company.email} e envie o produto pelos Correios com "Frete a Cobrar". Você pode trocar por outro produto. Se a troca for por defeito, enviamos o mesmo produto novo para você.`,
      },
      {
        pergunta: 'O produto chegou danificado. E agora?',
        resposta: `Entre em contato pelo ${company.email} ou WhatsApp ${company.whatsappLabel}. Enviamos um novo.`,
      },
    ],
  },
]
