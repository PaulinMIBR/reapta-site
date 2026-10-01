import { useEffect } from 'react'

/** Título da aba: o leitor de tela anuncia ao trocar de página (WCAG 2.4.2). */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | Reapta Soluções Inclusivas` : 'Reapta — Soluções Inclusivas'
  }, [title])
}
