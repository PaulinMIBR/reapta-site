/**
 * Dados institucionais da Reapta, copiados de reapta.com.br (rodapé e "Quem somos").
 * Qualquer mudança aqui precisa ser confirmada com a empresa.
 */
export const company = {
  nome: 'Reapta',
  slogan: 'Roupas e acessórios adaptados',
  razao: 'Reapta Soluções Inclusivas',
  cnpj: '47.669.258/0001-49',
  whatsapp: '5561998641991',
  whatsappLabel: '(61) 99864-1991',
  telefone: '(61) 3242-7602',
  telefoneHref: 'tel:+556132427602',
  email: 'reaptainclusiva2@gmail.com',
  endereco: 'Avenida Sucupira, módulo 20, sala 2 — Riacho Fundo I, Brasília-DF. CEP 71.825-300',
  instagram: 'https://www.instagram.com/reaptainclusiva',
  facebook: 'https://www.facebook.com/reaptainclusiva',
  lojaAtual: 'https://www.reapta.com.br',
  fundadora: 'Silvia Alencar',
} as const

/** Regras comerciais exibidas no site (wireframes da equipe + FAQ da loja atual). */
export const commerce = {
  freteGratisAcima: 100,
  /** Valor de demonstração. A loja real calcula o frete na plataforma de pagamento. */
  freteDemonstracao: 19.9,
  prazoEntrega: '3 a 7 dias úteis após a confirmação do pagamento',
  prazoProcessamento: 'até 3 dias úteis após a confirmação do pagamento',
  prazoArrependimento: 7,
  limiteEstoqueBaixo: 5,
} as const
