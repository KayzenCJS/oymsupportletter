import { useState } from 'react'
import { BookmarkPlus, Check, Link2, PenLine, UserRound, Users } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Input, Select } from '../ui/Inputs'
import { Modal } from '../ui/Modal'
import { useFieldError } from './validationContext'

export function SignatureSection() {
  const draft = useAppStore((state) => state.draft)
  const signers = useAppStore((state) => state.signers)
  const sets = useAppStore((state) => state.signatureSets)
  const setSignerAt = useAppStore((state) => state.setSignerAt)
  const setSignatureMode = useAppStore((state) => state.setSignatureMode)
  const applySignatureSet = useAppStore((state) => state.applySignatureSet)
  const addSignatureSet = useAppStore((state) => state.addSignatureSet)
  const setRoute = useAppStore((state) => state.setRoute)
  const signerError = useFieldError('firmas.responsables')

  const [saveOpen, setSaveOpen] = useState(false)
  const [setName, setSetName] = useState('')
  const [selectedSet, setSelectedSet] = useState('')

  const two = draft.senderIds.length > 1
  const first = signers.find((signer) => signer.id === draft.senderIds[0])
  const second = signers.find((signer) => signer.id === draft.senderIds[1])

  const handleSaveSet = () => {
    if (!setName.trim() || draft.senderIds.length === 0) return
    addSignatureSet(setName, draft.senderIds)
    setSetName('')
    setSaveOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink/35 p-1">
        <button
          type="button"
          onClick={() => setSignatureMode(false)}
          className={`flex h-9 items-center justify-center gap-2 rounded-lg text-[12px] font-semibold transition-all ${
            !two ? 'bg-slateblue text-white shadow' : 'text-white hover:text-white'
          }`}
        >
          <PenLine className="h-3.5 w-3.5" />
          Una firma
        </button>
        <button
          type="button"
          onClick={() => setSignatureMode(true)}
          className={`flex h-9 items-center justify-center gap-2 rounded-lg text-[12px] font-semibold transition-all ${
            two ? 'bg-slateblue text-white shadow' : 'text-white hover:text-white'
          }`}
        >
          <Users className="h-3.5 w-3.5" />
          Dos firmas
        </button>
      </div>

      {signers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-lavender/30 p-5 text-center">
          <UserRound className="mx-auto h-6 w-6 text-white" />
          <p className="mt-2 text-[12px] text-white">No hay responsables registrados.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setRoute('responsables')}
          >
            Administrar responsables
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <Field label="Firma principal" error={signerError}>
            <Select
              value={draft.senderIds[0] ?? ''}
              onChange={(event) => setSignerAt(0, event.target.value)}
            >
              <option value="">Seleccione un responsable</option>
              {signers.map((signer) => (
                <option key={signer.id} value={signer.id} disabled={signer.id === draft.senderIds[1]}>
                  {signer.name} — {signer.position}
                </option>
              ))}
            </Select>
            {first && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-white">
                <span>{first.school}</span>
                <span className="h-1 w-1 rounded-full bg-lavender/40" />
                <span>{first.campus}</span>
              </div>
            )}
          </Field>

          {two && (
            <Field label="Segunda firma">
              <Select
                value={draft.senderIds[1] ?? ''}
                onChange={(event) => setSignerAt(1, event.target.value)}
              >
                <option value="">Seleccione un responsable</option>
                {signers.map((signer) => (
                  <option key={signer.id} value={signer.id} disabled={signer.id === draft.senderIds[0]}>
                    {signer.name} — {signer.position}
                  </option>
                ))}
              </Select>
              {second && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-white">
                  <span>{second.school}</span>
                  <span className="h-1 w-1 rounded-full bg-lavender/40" />
                  <span>{second.campus}</span>
                </div>
              )}
            </Field>
          )}
        </div>
      )}

      <div className="h-px bg-white/[0.06]" />

      <div className="space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-white">
          Combinaciones guardadas
        </p>
        <div className="flex gap-2">
          <Select
            value={selectedSet}
            onChange={(event) => setSelectedSet(event.target.value)}
            className="flex-1"
            aria-label="Combinación de firmas"
          >
            <option value="">Seleccione una combinación</option>
            {sets.map((setItem) => (
              <option key={setItem.id} value={setItem.id}>
                {setItem.name}
              </option>
            ))}
          </Select>
          <Button
            variant="secondary"
            size="md"
            icon={<Link2 className="h-3.5 w-3.5" />}
            disabled={!selectedSet}
            onClick={() => applySignatureSet(selectedSet)}
          >
            Aplicar
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={<BookmarkPlus className="h-3.5 w-3.5" />}
            onClick={() => setSaveOpen(true)}
            disabled={!draft.senderIds.length}
          >
            Guardar combinación actual
          </Button>
          <span className="text-[10.5px] text-white">
            {sets.length} {sets.length === 1 ? 'combinación disponible' : 'combinaciones disponibles'}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setRoute('responsables')}
        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white transition-colors hover:text-peach"
      >
        <UserRound className="h-3.5 w-3.5" />
        Administrar responsables y firmas
      </button>

      <Modal
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        title="Guardar combinación de firmas"
        description="Podrá reutilizarla en futuras cartas desde el generador."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSaveOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              icon={<Check className="h-4 w-4" />}
              onClick={handleSaveSet}
              disabled={!setName.trim()}
            >
              Guardar combinación
            </Button>
          </>
        }
      >
        <Field label="Nombre de la combinación" required>
          <Input
            value={setName}
            onChange={(event) => setSetName(event.target.value)}
            placeholder="Psicología — Coordinación"
            autoFocus
            onKeyDown={(event) => {
              if (event.key === 'Enter') handleSaveSet()
            }}
          />
        </Field>
        <p className="mt-2 text-[11px] text-white">
          Firmas: {draft.senderIds.map((id) => signers.find((s) => s.id === id)?.name).filter(Boolean).join(' y ')}
        </p>
      </Modal>
    </div>
  )
}
