import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  htmlFor?: string
  required?: boolean
  hint?: string
  error?: string
  children: ReactNode
  className?: string
}

export function Field({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
  className = '',
}: FieldProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-white"
      >
        {label}
        {required && <span className="text-peach">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] leading-snug text-red-300">{error}</p>
      ) : hint ? (
        <p className="text-[11px] leading-snug text-white">{hint}</p>
      ) : null}
    </div>
  )
}
