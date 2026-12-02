import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

const base =
  'w-full rounded-xl border border-lavender/20 bg-slateblue/25 px-3.5 text-[13px] text-white placeholder:text-white outline-none transition-all duration-200 focus:border-peach/70 focus:bg-slateblue/35 focus:ring-2 focus:ring-peach/15'

export function Input({ className = '', ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${base} h-10 ${className}`} {...rest} />
}

export function Select({
  className = '',
  children,
  ...rest
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${base} h-10 cursor-pointer appearance-none pr-8 ${className}`} {...rest}>
      {children}
    </select>
  )
}

export function Textarea({
  className = '',
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${base} min-h-24 resize-y py-2.5 leading-relaxed ${className}`} {...rest} />
}
