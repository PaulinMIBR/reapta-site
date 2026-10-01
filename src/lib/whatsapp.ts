import { company } from '../data/company'

/** Link para o WhatsApp da Reapta com mensagem pronta (o cliente revisa antes de enviar). */
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${company.whatsapp}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function productQuestion(productName: string, opcoes: string[] = []) {
  const detalhe = opcoes.length ? ` (${opcoes.join(', ')})` : ''
  return whatsappLink(`Olá, Reapta! Tenho uma dúvida sobre o produto "${productName}"${detalhe}. `)
}
