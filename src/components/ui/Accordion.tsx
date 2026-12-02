import { useState, type ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface AccordionProps {
  title: string
  icon?: ReactNode
  description?: string
  defaultOpen?: boolean
  badge?: ReactNode
  children: ReactNode
  id?: string
}

export function Accordion({
  title,
  icon,
  description,
  defaultOpen = false,
  badge,
  children,
  id,
}: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section
      id={id}
      className="overflow-hidden rounded-2xl border border-white/[0.06] bg-panel/75 transition-colors"
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.025]"
        aria-expanded={open}
      >
        {icon && (
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slateblue/40 text-peach">
            {icon}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold text-white">{title}</span>
          {description && (
            <span className="mt-0.5 block truncate text-[11px] text-white">{description}</span>
          )}
        </span>
        {badge}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-white transition-transform duration-300 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ease-out ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-white/[0.05] px-4 py-4">{children}</div>
        </div>
      </div>
    </section>
  )
}
