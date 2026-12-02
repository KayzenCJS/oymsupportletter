import { CalendarDays, FileText, Hash, RefreshCw, Wand2 } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { composeCode, formatNumber, nextNumber } from '../../lib/numbering'
import { Field } from '../ui/Field'
import { Input } from '../ui/Inputs'
import { Toggle } from '../ui/Toggle'
import { useFieldError } from './validationContext'

export function DocumentSection() {
  const draft = useAppStore((state) => state.draft)
  const settings = useAppStore((state) => state.settings)
  const history = useAppStore((state) => state.history)
  const templates = useAppStore((state) => state.templates)
  const updateDraft = useAppStore((state) => state.updateDraft)

  const dateError = useFieldError('documento.date')
  const codeError = useFieldError('documento.code')
  const subjectError = useFieldError('documento.subject')

  const updateCode = (patch: Partial<typeof draft.code>) => {
    updateDraft({ code: { ...draft.code, ...patch } })
  }

  const assignNext = () => {
    const next = nextNumber(settings, history, draft.code)
    updateCode({ number: formatNumber(next, settings.numbering.padding) })
  }

  const setAuto = (auto: boolean) => {
    if (auto) {
      const next = nextNumber(settings, history, draft.code)
      updateDraft({
        codeAuto: true,
        code: { ...draft.code, number: formatNumber(next, settings.numbering.padding) },
      })
    } else {
      updateDraft({ codeAuto: false })
    }
  }

  const templateSubject = templates[draft.type].subject

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Fecha de emisión" required htmlFor="date" error={dateError}>
          <div className="relative">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
            <Input
              id="date"
              type="date"
              value={draft.date}
              onChange={(event) => updateDraft({ date: event.target.value })}
              className={`pl-9 ${dateError ? 'border-red-400/60' : ''}`}
            />
          </div>
        </Field>

        <Field label="Asunto" required htmlFor="subject" error={subjectError}>
          <Input
            id="subject"
            value={draft.subject}
            onChange={(event) => updateDraft({ subject: event.target.value })}
            placeholder="Solicitud Pasantía."
            className={subjectError ? 'border-red-400/60' : ''}
          />
        </Field>
      </div>

      <div className="rounded-xl border border-dashed border-lavender/25 bg-ink/35 p-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Código institucional
            </p>
            <p className="mt-0.5 truncate font-mono text-[14px] font-semibold text-peach">
              {composeCode(draft.code) || '—'}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-white">
            {draft.codeAuto ? 'Automático' : 'Manual'}
          </span>
        </div>
        {codeError && <p className="mt-1 text-[11px] text-red-300">El número correlativo es obligatorio.</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Organización" htmlFor="code-org">
          <Input
            id="code-org"
            value={draft.code.org}
            onChange={(event) => updateCode({ org: event.target.value })}
            placeholder="O&M"
          />
        </Field>
        <Field label="Recinto" htmlFor="code-campus">
          <Input
            id="code-campus"
            value={draft.code.campus}
            onChange={(event) => updateCode({ campus: event.target.value })}
            placeholder="SDE"
          />
        </Field>
        <Field label="Departamento" htmlFor="code-dept">
          <Input
            id="code-dept"
            value={draft.code.department}
            onChange={(event) => updateCode({ department: event.target.value })}
            placeholder="EP"
          />
        </Field>
        <Field label="Tipo" htmlFor="code-type">
          <Input
            id="code-type"
            value={draft.code.type}
            onChange={(event) => updateCode({ type: event.target.value })}
            placeholder="EP"
          />
        </Field>
      </div>

      <Field
        label="Número correlativo"
        htmlFor="code-number"
        error={codeError}
        hint={draft.codeAuto ? 'Se asigna automáticamente evitando duplicados en el historial.' : 'Introduzca el número manualmente.'}
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Hash className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
            <Input
              id="code-number"
              value={draft.code.number}
              onChange={(event) => updateCode({ number: event.target.value.replace(/[^\d]/g, '') })}
              readOnly={draft.codeAuto}
              placeholder="171"
              className={`pl-9 ${draft.codeAuto ? 'cursor-not-allowed opacity-80' : ''} ${codeError ? 'border-red-400/60' : ''}`}
            />
          </div>
          <button
            type="button"
            onClick={assignNext}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-lavender/25 px-3 text-[11px] font-semibold text-white transition-colors hover:border-peach/50 hover:text-peach"
            title="Asignar el siguiente número disponible"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Siguiente
          </button>
        </div>
      </Field>

      <Toggle
        checked={draft.codeAuto}
        onChange={setAuto}
        label="Numeración automática"
        description="Genera el correlativo a partir de los contadores y del historial, sin repetir códigos."
      />

      {draft.subject.trim() !== templateSubject.trim() && (
        <button
          type="button"
          onClick={() => updateDraft({ subject: templateSubject })}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white transition-colors hover:text-peach"
        >
          <Wand2 className="h-3.5 w-3.5" />
          Restaurar asunto de la plantilla: “{templateSubject}”
        </button>
      )}

      <div className="flex items-start gap-2 rounded-xl bg-lavender/[0.07] p-3 text-[11px] leading-relaxed text-white">
        <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-peach" />
        <p>
          El código se compone como <span className="font-mono text-white/90">ORG-RECINTO-DEPTO-TIPO-NÚMERO</span>.
          Puede configurar los segmentos predeterminados en Configuración.
        </p>
      </div>
    </div>
  )
}
