/**
 * Botões do Design System (componentes, item 4):
 * - primary: laranja #FF7A00, 48px de altura, raio 10px, texto 16px semibold
 * - secondary: fundo branco, borda laranja, texto laranja escuro
 * - quiet: ações de menor peso (remover, limpar)
 */
export type Variant = 'primary' | 'secondary' | 'quiet' | 'dark'
export type Size = 'md' | 'sm'

const base =
  'inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] font-semibold no-underline transition duration-200 select-none active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-ink hover:bg-[#ff8f26] shadow-[inset_0_-2px_0_rgba(0,0,0,0.12)]',
  secondary: 'border-2 border-brand bg-white text-brand-ink hover:bg-brand-soft',
  quiet: 'text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink',
  dark: 'bg-ink text-white hover:bg-black',
}

const sizes: Record<Size, string> = {
  md: 'min-h-12 px-5 text-base',
  sm: 'min-h-11 px-4 text-[0.9375rem]',
}

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', extra = '') =>
  [base, variants[variant], variant === 'quiet' ? 'min-h-11 px-1' : sizes[size], extra].join(' ')
