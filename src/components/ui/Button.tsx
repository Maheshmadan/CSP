import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'primary' | 'accent' | 'secondary' | 'danger'
type Size = 'sm' | 'md' | 'lg'

// Matches the design's buttons: 3px pencil border, wobbly edge, hard shadow, press-in on click.
const base =
  'inline-flex items-center justify-center gap-2 border-[3px] border-pencil rounded-wobbly font-body font-bold shadow-hard ' +
  'transition-all btn-press disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-x-0 disabled:hover:translate-y-0'

const variants: Record<Variant, string> = {
  // Nav "Contact" button
  primary: 'bg-white text-pencil hover:bg-marker hover:text-white',
  // "Send Inquiry" button
  accent: 'bg-marker text-white hover:translate-x-1 hover:translate-y-1 hover:shadow-none',
  secondary: 'bg-white text-pencil hover:bg-pen hover:text-white',
  danger: 'bg-white text-marker hover:bg-marker hover:text-white',
}

const sizes: Record<Size, string> = {
  sm: 'min-h-[40px] px-4 py-1 text-lg',
  md: 'min-h-[48px] px-6 py-2 text-xl',
  lg: 'min-h-[56px] px-8 py-3 text-2xl',
}

type Common = { variant?: Variant; size?: Size; className?: string; children: ReactNode }
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export default function Button(props: AsButton | AsLink) {
  const { variant = 'primary', size = 'md', className, children, ...rest } = props
  const classes = cn(base, variants[variant], sizes[size], className)

  if (rest.href !== undefined) {
    return (
      <a className={classes} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" className={classes} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>
      {children}
    </button>
  )
}
