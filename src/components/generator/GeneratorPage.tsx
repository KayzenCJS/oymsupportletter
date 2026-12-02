import { useMemo, useRef, useState } from 'react'
import { Eye, SlidersHorizontal } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { validateDraft } from '../../lib/validation'
import { LetterForm } from './LetterForm'
import { PreviewPane } from './PreviewPane'
import { ValidationContext } from './validationContext'

export function GeneratorPage() {
  const draft = useAppStore((state) => state.draft)
  const issues = useMemo(() => validateDraft(draft), [draft])
  const [showValidation, setShowValidation] = useState(false)
  const [mobileTab, setMobileTab] = useState<'info' | 'preview'>('info')
  const leftRef = useRef<HTMLDivElement>(null)

  const handleInvalid = () => {
    setShowValidation(true)
    setMobileTab('info')
    leftRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <ValidationContext.Provider value={{ show: showValidation, issues }}>
      <div className="flex min-h-0 flex-col lg:h-full">
        <div className="sticky top-[57px] z-30 border-b border-white/[0.06] bg-ink/95 px-3 py-2 backdrop-blur lg:hidden">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-panel/70 p-1">
            <button
              type="button"
              onClick={() => setMobileTab('info')}
              className={`flex h-9 items-center justify-center gap-2 rounded-lg text-[12px] font-semibold transition-all ${
                mobileTab === 'info'
                  ? 'bg-slateblue text-white shadow'
                  : 'text-white hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Información
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex h-9 items-center justify-center gap-2 rounded-lg text-[12px] font-semibold transition-all ${
                mobileTab === 'preview'
                  ? 'bg-slateblue text-white shadow'
                  : 'text-white hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Vista previa
              {issues.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-400/20 px-1 text-[9px] font-bold text-amber-200">
                  {issues.length}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1">
          <div
            ref={leftRef}
            className={`scroll-slim min-w-0 shrink-0 lg:w-[478px] lg:overflow-y-auto lg:border-r lg:border-white/[0.06] xl:w-[505px] ${
              mobileTab === 'info' ? 'block w-full' : 'hidden lg:block'
            }`}
          >
            <div className="px-4 py-5 sm:px-5 lg:py-6">
              <LetterForm />
            </div>
          </div>

          <div
            className={`min-w-0 flex-1 lg:flex lg:min-h-0 ${
              mobileTab === 'preview' ? 'flex min-h-[calc(100dvh-118px)]' : 'hidden'
            }`}
          >
            <PreviewPane onInvalid={handleInvalid} />
          </div>
        </div>
      </div>
    </ValidationContext.Provider>
  )
}
