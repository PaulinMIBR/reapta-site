import { useEffect } from 'react'

const SITE = 'Reapta Soluções Inclusivas'
const DEFAULT_DESCRIPTION =
  'Roupas e acessórios adaptados para cadeirantes, pessoas acamadas, idosos, crianças e cuidadores. Entrega para todo o Brasil.'

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(selector)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attr, key)
    document.head.appendChild(tag)
  }
  tag.content = content
}

/**
 * Título da aba (o leitor de tela anuncia ao trocar de página, WCAG 2.4.2) e
 * descrição da página para Google e compartilhamento no WhatsApp.
 */
export function useTitle(title: string, description = DEFAULT_DESCRIPTION) {
  useEffect(() => {
    const full = title ? `${title} | ${SITE}` : 'Reapta — Soluções Inclusivas'
    document.title = full
    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', full)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
  }, [title, description])
}
