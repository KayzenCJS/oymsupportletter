import { useState } from 'react'
import {
  AlertTriangle,
  Bot,
  RotateCcw,
  Sparkles,
  Undo2,
  Wand2,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Textarea } from '../ui/Inputs'
import { Modal } from '../ui/Modal'

export function BodySection() {
  const draft = useAppStore((state) => state.draft)
  const settings = useAppStore((state) => state.settings)
  const regenerate = useAppStore((state) => state.regenerate)
  const regenerateWithAI = useAppStore((state) => state.regenerateWithAI)
  const setBody = useAppStore((state) => state.setBody)
  const restoreBody = useAppStore((state) => state.restoreBody)
  const updateDraft = useAppStore((state) => state.updateDraft)
  const appendObservations = useAppStore((state) => state.appendObservations)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)

  const paragraphs = draft.body.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()).length
  const words = draft.body.trim() ? draft.body.trim().split(/\s+/).length : 0
  const canRestore = draft.body !== draft.generatedBody

  const handleRegenerate = () => {
    if (draft.bodyEdited) {
      setConfirmOpen(true)
      return
    }
    regenerate()
  }

  const handleAIGenerate = async () => {
    setAiLoading(true)
    try {
      await regenerateWithAI()
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {draft.bodyEdited ? (
            <Badge tone="amber">
              <AlertTriangle className="h-3 w-3" />
              Editada manualmente
            </Badge>
          ) : (
            <Badge tone="green">
              <Sparkles className="h-3 w-3" />
              Generada
            </Badge>
          )}
          <span className="text-[10.5px] text-white">
            {paragraphs} párrafo{paragraphs === 1 ? '' : 's'} · {words} palabra{words === 1 ? '' : 's'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="sm"
            icon={<Wand2 className="h-3.5 w-3.5" />}
            onClick={handleRegenerate}
          >
            Regenerar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Undo2 className="h-3.5 w-3.5" />}
            onClick={restoreBody}
            disabled={!canRestore}
            title="Restaurar la versión generada"
          >
            Restaurar
          </Button>
        </div>
      </div>

      {draft.bodyEdited && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3 text-[11px] leading-relaxed text-amber-100/85">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
          <p>
            La edición manual prevalece sobre la regeneración automática. Si cambia datos del
            formulario, el cuerpo no se sobrescribirá hasta que solicite una nueva versión.
          </p>
        </div>
      )}

      <Field
        label="Cuerpo de la carta"
        htmlFor="letter-body"
        hint="Separe los párrafos con una línea en blanco. El listado de estudiantes y las firmas se generan por separado."
      >
        <Textarea
          id="letter-body"
          value={draft.body}
          onChange={(event) => setBody(event.target.value)}
          rows={13}
          className="min-h-[280px] font-doc text-[13px] leading-relaxed"
          placeholder="El cuerpo generado aparecerá aquí…"
        />
      </Field>

      <div className="flex flex-wrap items-center gap-2">
        {settings.ai.enabled && (
          <Button
            variant="outline"
            size="sm"
            icon={<Bot className="h-3.5 w-3.5" />}
            onClick={handleAIGenerate}
            loading={aiLoading}
          >
            Generar con IA
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          icon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={handleRegenerate}
        >
          Nueva versión
        </Button>
      </div>

      <div className="h-px bg-white/[0.06]" />

      <Field
        label="Observaciones adicionales"
        htmlFor="observations"
        hint="Opcional. Se incorporan al cuerpo como párrafo de observaciones."
      >
        <Textarea
          id="observations"
          value={draft.observations}
          onChange={(event) => updateDraft({ observations: event.target.value })}
          rows={3}
          placeholder="Información adicional que deba constar en la carta…"
        />
      </Field>

      <Button
        variant="secondary"
        size="sm"
        icon={<Sparkles className="h-3.5 w-3.5" />}
        onClick={appendObservations}
        disabled={!draft.observations.trim()}
      >
        Insertar observaciones en el cuerpo
      </Button>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Regenerar el cuerpo de la carta"
        description="La versión editada manualmente será reemplazada por una nueva redacción generada. Esta acción no se puede deshacer."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              icon={<Wand2 className="h-4 w-4" />}
              onClick={() => {
                setConfirmOpen(false)
                regenerate()
              }}
            >
              Regenerar
            </Button>
          </>
        }
      />
    </div>
  )
}
