import { useState } from 'react'
import {
  AlertTriangle,
  BriefcaseBusiness,
  Building2,
  Check,
  CheckCircle2,
  FileSignature,
  FileText,
  PenLine,
  Save,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { LetterTypeId } from '../../types'
import { completionPercent, requiredChecklist, isFilled } from '../../lib/validation'
import { Accordion } from '../ui/Accordion'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { Progress } from '../ui/Progress'
import { useValidation } from './validationContext'
import { DocumentSection } from './DocumentSection'
import { RecipientSection } from './RecipientSection'
import { RequestSection } from './RequestSection'
import { SignatureSection } from './SignatureSection'
import { BodySection } from './BodySection'

const TYPE_META: Record<LetterTypeId, { label: string; short: string; icon: typeof BriefcaseBusiness }> = {
  pasantia: {
    label: 'Solicitud de Pasantía',
    short: 'Pasantía',
    icon: BriefcaseBusiness,
  },
  permiso: {
    label: 'Permiso / Visita Institucional',
    short: 'Permiso / Visita',
    icon: Building2,
  },
}

function SectionBadge({ section }: { section: string }) {
  const draft = useAppStore((state) => state.draft)
  const items = requiredChecklist(draft).filter((item) => item.section === section)
  if (!items.length) return null
  const missing = items.filter((item) => !isFilled(item.value)).length
  if (missing === 0) {
    return (
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300" title="Sección completa">
        <Check className="h-3 w-3" />
      </span>
    )
  }
  return (
    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400/15 px-1.5 text-[10px] font-bold text-amber-200" title={`${missing} dato(s) pendiente(s)`}>
      {missing}
    </span>
  )
}

export function LetterForm() {
  const draft = useAppStore((state) => state.draft)
  const templates = useAppStore((state) => state.templates)
  const setType = useAppStore((state) => state.setType)
  const loadExample = useAppStore((state) => state.loadExample)
  const clearDraft = useAppStore((state) => state.clearDraft)
  const saveLetter = useAppStore((state) => state.saveLetter)
  const showToast = useAppStore((state) => state.showToast)

  const [clearOpen, setClearOpen] = useState(false)
  const { show, issues } = useValidation()
  const completion = completionPercent(draft)
  const template = templates[draft.type]
  const typeMeta = TYPE_META[draft.type]

  const handleType = (type: LetterTypeId) => {
    if (!templates[type].enabled) {
      showToast('Este formato está deshabilitado en Plantillas.', 'info')
      return
    }
    setType(type)
  }

  return (
    <div className="space-y-4">
      <header>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-peach">
              Generador de cartas
            </p>
            <h1 className="mt-1 text-[22px] font-semibold leading-tight text-white">
              Nueva comunicación
            </h1>
            <p className="mt-1 text-[11.5px] text-white">
              {typeMeta.label} · Recinto Santo Domingo Este
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<Save className="h-3.5 w-3.5" />}
            onClick={() => saveLetter('borrador')}
            title="Guardar borrador en el historial"
          >
            Borrador
          </Button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <Progress value={completion} className="flex-1" />
          <span className="w-10 text-right text-[11px] font-semibold tabular-nums text-white">
            {completion}%
          </span>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(TYPE_META) as LetterTypeId[]).map((type) => {
          const meta = TYPE_META[type]
          const Icon = meta.icon
          const active = draft.type === type
          const enabled = templates[type].enabled
          return (
            <button
              key={type}
              type="button"
              onClick={() => handleType(type)}
              aria-pressed={active}
              className={`group relative flex flex-col items-start gap-2 rounded-2xl border p-3 text-left transition-all duration-200 ${
                active
                  ? 'border-peach/55 bg-peach/[0.08] shadow-[0_10px_30px_-18px_rgba(249,177,122,0.65)]'
                  : 'border-white/[0.07] bg-panel/60 hover:border-lavender/35 hover:bg-panel'
              } ${enabled ? '' : 'cursor-not-allowed opacity-45'}`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  active ? 'bg-peach text-ink' : 'bg-slateblue/45 text-white group-hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>
                <span className={`block text-[12px] font-semibold ${active ? 'text-peach' : 'text-white'}`}>
                  {meta.short}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-[10px] leading-snug text-white">
                  {templates[type].description}
                </span>
              </span>
              {active && (
                <span className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-peach text-ink">
                  <Check className="h-2.5 w-2.5" />
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            loadExample()
            showToast('Ejemplo institucional cargado. Puede editar todos los datos.')
          }}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white transition-colors hover:text-peach"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Cargar ejemplo
        </button>
        <span className="h-1 w-1 rounded-full bg-lavender/35" />
        <button
          type="button"
          onClick={() => setClearOpen(true)}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white transition-colors hover:text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Limpiar formulario
        </button>
        <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-white">
          <CheckCircle2 className="h-3 w-3 text-emerald-400/80" />
          Guardado automático
        </span>
      </div>

      {show && issues.length > 0 && (
        <div className="animate-fade-up rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] p-3.5">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-amber-100">
                Faltan {issues.length} dato{issues.length === 1 ? '' : 's'} obligatorio{issues.length === 1 ? '' : 's'}
              </p>
              <p className="mt-0.5 text-[10.5px] leading-relaxed text-amber-100/70">
                Complete la información para generar la versión definitiva y exportar el documento.
              </p>
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {issues.slice(0, 10).map((issue) => (
              <span
                key={issue.field}
                className="rounded-md border border-amber-400/20 bg-amber-400/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-100/90"
              >
                {issue.label}
              </span>
            ))}
            {issues.length > 10 && (
              <span className="px-1 py-0.5 text-[10px] text-amber-100/70">
                +{issues.length - 10} más
              </span>
            )}
          </div>
        </div>
      )}

      {show && issues.length === 0 && (
        <div className="animate-fade-up flex items-center gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.07] p-3 text-[12px] font-medium text-emerald-100">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          Documento completo y listo para exportar.
        </div>
      )}

      <div className="space-y-2.5">
        <Accordion
          title="Documento"
          description="Fecha, código institucional y asunto"
          icon={<FileText className="h-4 w-4" />}
          badge={<SectionBadge section="Documento" />}
        >
          <DocumentSection />
        </Accordion>

        <Accordion
          title="Destinatario"
          description="A quién se dirige la comunicación"
          icon={<UserRound className="h-4 w-4" />}
          badge={<SectionBadge section="Destinatario" />}
          defaultOpen
        >
          <RecipientSection />
        </Accordion>

        <Accordion
          title="Datos de la solicitud"
          description={
            draft.type === 'pasantia'
              ? 'Estudiante, duración y solicitudes'
              : 'Actividad académica y relación de estudiantes'
          }
          icon={draft.type === 'pasantia' ? <BriefcaseBusiness className="h-4 w-4" /> : <Users className="h-4 w-4" />}
          badge={<SectionBadge section="Solicitud" />}
          defaultOpen
        >
          <RequestSection />
        </Accordion>

        <Accordion
          title="Firmas y responsables"
          description="Una o dos firmas institucionales"
          icon={<FileSignature className="h-4 w-4" />}
          badge={<SectionBadge section="Firmas" />}
        >
          <SignatureSection />
        </Accordion>

        <Accordion
          title="Cuerpo de la carta"
          description="Redacción generada, edición manual y observaciones"
          icon={<PenLine className="h-4 w-4" />}
        >
          <BodySection />
        </Accordion>
      </div>

      <div className="rounded-2xl border border-white/[0.05] bg-panel/40 p-3">
        <p className="text-[10px] leading-relaxed text-white">
          <span className="font-semibold text-white">Formato activo:</span> {template.name}. Los
          datos personales se guardan únicamente en este navegador.
        </p>
      </div>

      <Modal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Limpiar formulario"
        description="Se vaciarán los datos de la carta actual. Los responsables, plantillas, configuración e historial se conservarán."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                clearDraft()
                setClearOpen(false)
                showToast('Formulario limpio. Se asignó un nuevo código.', 'info')
              }}
            >
              Limpiar
            </Button>
          </>
        }
      />
    </div>
  )
}
