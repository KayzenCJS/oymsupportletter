import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Loader2 } from 'lucide-react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  loading?: boolean
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary:
    'bg-peach text-ink hover:bg-[#ffc08c] active:bg-[#eda267] shadow-[0_8px_22px_-10px_rgba(249,177,122,0.8)]',
  secondary: 'bg-slateblue/55 text-white hover:bg-slateblue/85 border border-white/5',
  ghost: 'bg-transparent text-white hover:text-white hover:bg-white/[0.06]',
  outline: 'bg-transparent text-white border border-lavender/35 hover:border-peach/60 hover:text-peach',
  danger: 'bg-red-500/15 text-red-200 border border-red-400/25 hover:bg-red-500/25',
}

const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[12px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-[13px] gap-2 rounded-xl',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  loading,
  fullWidth,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold tracking-[0.01em] transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-peach/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  )
}
