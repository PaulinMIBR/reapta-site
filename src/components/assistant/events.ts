/** Abre o Assistente Reapta de qualquer lugar do site, opcionalmente já com uma pergunta. */
export const ASSISTANT_EVENT = 'reapta:assistente'

export function openAssistant(message?: string) {
  window.dispatchEvent(new CustomEvent<string | undefined>(ASSISTANT_EVENT, { detail: message }))
}
