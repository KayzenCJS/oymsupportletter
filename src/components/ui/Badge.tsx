import type { ReactNode } from 'react'

type Tone = 'neutral' | 'peach' | 'green' | 'blue' | 'red' | 'amber'

const tones: Record<Tone, string> = {
  neutral: 'bg-white/[0.06] text-white border-white/[0.08]',
  peach: 'bg-peach/10 text-peach border-peach/25',
  green: 'bg-emerald-400/10 text-emerald-300 border-emerald-400/20',
  blue: 'bg-lavender/15 text-[#b7bee4] border-lavender/25',
  red: 'bg-red-400/10 text-red-300 border-red-400/20',
  amber: 'bg-amber-400/10 text-amber-200 border-amber-400/20',
}

export function Badge({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
