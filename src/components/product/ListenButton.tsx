import { Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'

const supported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/**
 * Lê o texto em voz alta com a voz do próprio aparelho (Web Speech API, sem custo).
 * Ajuda idosos, pessoas com baixa visão e quem tem dificuldade de leitura.
 */
export function ListenButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false)

  // Para a leitura ao sair da página.
  useEffect(() => () => void (supported() && window.speechSynthesis.cancel()), [])

  if (!supported()) return null

  const toggle = () => {
    const synth = window.speechSynthesis
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'pt-BR'
    utterance.rate = 0.95
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('pt-br'))
    if (voice) utterance.voice = voice
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    synth.cancel()
    synth.speak(utterance)
    setSpeaking(true)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-4 font-semibold transition hover:bg-canvas aria-pressed:bg-ink aria-pressed:text-white"
    >
      {speaking ? <Square aria-hidden className="size-4" /> : <Volume2 aria-hidden className="size-5" />}
      {speaking ? 'Parar leitura' : 'Ouvir descrição'}
    </button>
  )
}
