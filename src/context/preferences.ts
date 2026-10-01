/** Preferências do painel de Acessibilidade (salvas no navegador). */
export type FontSize = 'normal' | 'grande' | 'maior'
export type Contrast = 'normal' | 'alto' | 'amarelo'
export interface A11yPrefs {
  fonte: FontSize
  contraste: Contrast
  /** fonte Atkinson Hyperlegible, criada para baixa visão */
  leituraFacil: boolean
  /** espaçamento de texto da WCAG 1.4.12 (letras, palavras, linhas, parágrafos) */
  espacamento: boolean
  destacarLinks: boolean
  pausarAnimacoes: boolean
}

export const DEFAULT_PREFS: A11yPrefs = {
  fonte: 'normal',
  contraste: 'normal',
  leituraFacil: false,
  espacamento: false,
  destacarLinks: false,
  pausarAnimacoes: false,
}
