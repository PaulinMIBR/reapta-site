import { Loader2 } from 'lucide-react'
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { buttonClass, type Size, type Variant } from './buttonStyles'

interface Common {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  children: ReactNode
}

export function Button({
  variant,
  size,
  icon,
  loading,
  loadingText,
  children,
  className = '',
  disabled,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; loadingText?: string }) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClass(variant, size, className)}
    >
      {loading ? <Loader2 aria-hidden className="size-5 animate-spin" /> : icon}
      {loading && loadingText ? loadingText : children}
    </button>
  )
}

export function ButtonLink({ variant, size, icon, children, className = '', ...rest }: Common & LinkProps) {
  return (
    <Link {...rest} className={buttonClass(variant, size, className)}>
      {icon}
      {children}
    </Link>
  )
}

/** Link externo (WhatsApp, Instagram). Avisa que abre em nova aba. */
export function ExternalButton({
  variant,
  size,
  icon,
  children,
  className = '',
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a {...rest} target="_blank" rel="noopener noreferrer" className={buttonClass(variant, size, className)}>
      {icon}
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}
