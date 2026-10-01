import { useEffect } from 'react'

declare global {
  interface Window {
    VLibras?: { Widget: new (url: string) => unknown }
  }
}

const SCRIPT = 'https://vlibras.gov.br/app/vlibras-plugin.js'

/**
 * VLibras: tradutor gratuito de português para Libras do Governo Federal
 * (História 2.3). Carrega depois da página pronta para não atrasar a primeira tela.
 * Mostra um botão azul na lateral direita; o avatar traduz o texto selecionado.
 */
export function VLibras() {
  useEffect(() => {
    if (document.querySelector(`script[src="${SCRIPT}"]`)) return
    const timer = window.setTimeout(() => {
      const script = document.createElement('script')
      script.src = SCRIPT
      script.async = true
      script.onload = () => {
        if (!window.VLibras) return
        new window.VLibras.Widget('https://vlibras.gov.br/app')
        // O widget espera o evento "load" da janela, que já passou num site React.
        window.dispatchEvent(new Event('load'))
      }
      document.body.appendChild(script)
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [])

  // Marcação exigida pelo plugin (atributos próprios do VLibras).
  return (
    <div {...{ vw: '' }} className="enabled">
      <div {...{ 'vw-access-button': '' }} className="active" />
      <div {...{ 'vw-plugin-wrapper': '' }}>
        <div className="vw-plugin-top-wrapper" />
      </div>
    </div>
  )
}
