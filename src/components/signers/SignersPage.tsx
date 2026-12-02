import { useState } from 'react'
import {
  BadgeCheck,
  BookmarkPlus,
  Building,
  Check,
  Link2,
  Pencil,
  Plus,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { Signer } from '../../types'
import { initials } from '../../lib/format'
import { PageHeader } from '../layout/PageHeader'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Input } from '../ui/Inputs'
import { Modal } from '../ui/Modal'

const EMPTY_SIGNER: Omit<Signer, 'id'> = {
  name: '',
  position: '',
  school: '',
  campus: 'Recinto Santo Domingo Este',
}

export function SignersPage() {
  const signers = useAppStore((state) => state.signers)
  const sets = useAppStore((state) => state.signatureSets)
  const draft = useAppStore((state) => state.draft)
  const addSigner = useAppStore((state) => state.addSigner)
  const updateSigner = useAppStore((state) => state.updateSigner)
  const deleteSigner = useAppStore((state) => state.deleteSigner)
  const addSignatureSet = useAppStore((state) => state.addSignatureSet)
  const deleteSignatureSet = useAppStore((state) => state.deleteSignatureSet)
  const applySignatureSet = useAppStore((state) => state.applySignatureSet)
  const showToast = useAppStore((state) => state.showToast)

  const [signerModal, setSignerModal] = useState(false)
  const [editing, setEditing] = useState<Signer | null>(null)
  const [form, setForm] = useState<Omit<Signer, 'id'>>(EMPTY_SIGNER)
  const [deleteSignerTarget, setDeleteSignerTarget] = useState<Signer | null>(null)

  const [setModal, setSetModal] = useState(false)
  const [setName, setSetName] = useState('')
  const [setIds, setSetIds] = useState<string[]>([])
  const [deleteSetTarget, setDeleteSetTarget] = useState<string | null>(null)

  const openNewSigner = () => {
    setEditing(null)
    setForm(EMPTY_SIGNER)
    setSignerModal(true)
  }

  const openEditSigner = (signer: Signer) => {
    setEditing(signer)
    setForm({
      name: signer.name,
      position: signer.position,
      school: signer.school,
      campus: signer.campus,
    })
    setSignerModal(true)
  }

  const saveSigner = () => {
    if (!form.name.trim() || !form.position.trim()) {
      showToast('El nombre y el cargo del responsable son obligatorios.', 'error')
      return
    }
    if (editing) {
      updateSigner(editing.id, form)
      showToast('Responsable actualizado.')
    } else {
      addSigner(form)
    }
    setSignerModal(false)
  }

  const openNewSet = () => {
    setSetName('')
    setSetIds(draft.senderIds.slice(0, 2))
    setSetModal(true)
  }

  const toggleSetSigner = (id: string) => {
    setSetIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id)
      if (current.length >= 2) return current
      return [...current, id]
    })
  }

  const saveSet = () => {
    if (!setName.trim() || setIds.length === 0) {
      showToast('Indique un nombre y al menos un responsable.', 'error')
      return
    }
    addSignatureSet(setName, setIds)
    setSetModal(false)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageHeader
        eyebrow="Firmas institucionales"
        title="Responsables"
        description="Registre encargados de departamento, coordinadores y cualquier responsable que firme las comunicaciones. Guarde combinaciones para reutilizarlas en una o dos firmas."
        actions={
          <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={openNewSigner}>
            Nuevo responsable
          </Button>
        }
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Badge tone="blue">
          <UserRound className="h-3 w-3" />
          {signers.length} responsable{signers.length === 1 ? '' : 's'}
        </Badge>
        <Badge tone="neutral">
          <Link2 className="h-3 w-3" />
          {sets.length} combinación{sets.length === 1 ? '' : 'es'}
        </Badge>
      </div>

      {signers.length === 0 ? (
        <div className="mt-5 rounded-3xl border border-dashed border-lavender/20 bg-panel/30 px-6 py-14 text-center">
          <UserRound className="mx-auto h-8 w-8 text-white" />
          <h2 className="mt-3 text-lg font-semibold text-white">Sin responsables registrados</h2>
          <p className="mt-1 text-[12px] text-white">
            Agregue al menos un responsable para poder firmar las cartas.
          </p>
          <Button variant="primary" className="mt-4" onClick={openNewSigner}>
            Agregar responsable
          </Button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {signers.map((signer) => (
            <article
              key={signer.id}
              className="group rounded-2xl border border-white/[0.07] bg-panel/60 p-4 transition-all hover:border-lavender/25 hover:bg-panel/80"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lavender/30 to-slateblue/40 text-[13px] font-bold text-white">
                  {initials(signer.name) || '—'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-[13px] font-semibold text-white">{signer.name}</h3>
                      <p className="mt-0.5 truncate text-[11px] text-peach/90">{signer.position}</p>
                    </div>
                    <div className="flex shrink-0 gap-0.5 opacity-70 transition-opacity group-hover:opacity-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="!px-1.5"
                        icon={<Pencil className="h-3.5 w-3.5" />}
                        onClick={() => openEditSigner(signer)}
                        title="Editar responsable"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="!px-1.5 hover:!text-red-300"
                        icon={<Trash2 className="h-3.5 w-3.5" />}
                        onClick={() => setDeleteSignerTarget(signer)}
                        title="Eliminar responsable"
                      />
                    </div>
                  </div>
                  <div className="mt-2 space-y-1 text-[10.5px] text-white">
                    {signer.school && (
                      <p className="flex items-center gap-1.5">
                        <Building className="h-3 w-3 shrink-0" />
                        <span className="truncate">{signer.school}</span>
                      </p>
                    )}
                    {signer.campus && (
                      <p className="flex items-center gap-1.5">
                        <BadgeCheck className="h-3 w-3 shrink-0" />
                        <span className="truncate">{signer.campus}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <section className="mt-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-white">Combinaciones de firmas</h2>
            <p className="mt-1 text-[11.5px] text-white">
              Guarde duplas o firmas individuales para aplicarlas con un clic.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={<BookmarkPlus className="h-3.5 w-3.5" />}
            onClick={openNewSet}
            disabled={signers.length === 0}
          >
            Nueva combinación
          </Button>
        </div>

        {sets.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-lavender/20 bg-panel/30 px-5 py-8 text-center text-[11.5px] text-white">
            Aún no hay combinaciones guardadas. Cree una para reutilizar sus firmas.
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-3">
            {sets.map((setItem) => {
              const members = setItem.signerIds
                .map((id) => signers.find((signer) => signer.id === id))
                .filter((signer): signer is Signer => Boolean(signer))
              const active =
                draft.senderIds.length === setItem.signerIds.length &&
                draft.senderIds.every((id, index) => id === setItem.signerIds[index])
              return (
                <article
                  key={setItem.id}
                  className={`rounded-2xl border p-3.5 transition-colors ${
                    active
                      ? 'border-peach/35 bg-peach/[0.06]'
                      : 'border-white/[0.07] bg-panel/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-[12px] font-semibold text-white">{setItem.name}</h3>
                    {active && <Badge tone="peach">En uso</Badge>}
                  </div>
                  <div className="mt-2 space-y-1">
                    {members.map((member) => (
                      <p key={member.id} className="truncate text-[10.5px] text-white">
                        {member.name} · <span className="text-white">{member.position}</span>
                      </p>
                    ))}
                  </div>
                  <div className="mt-2.5 flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Check className="h-3 w-3" />}
                      onClick={() => {
                        applySignatureSet(setItem.id)
                        showToast('Combinación aplicada a la carta actual.')
                      }}
                    >
                      Aplicar
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Trash2 className="h-3 w-3" />}
                      className="ml-auto !px-2 hover:!text-red-300"
                      onClick={() => setDeleteSetTarget(setItem.id)}
                      title="Eliminar combinación"
                    />
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <div className="mt-6 flex items-start gap-2 rounded-2xl border border-white/[0.05] bg-panel/35 p-3.5 text-[10.5px] leading-relaxed text-white">
        <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
        <p>
          Los nombres y cargos incluidos inicialmente son ejemplos tomados de los formatos de
          referencia. Puede editarlos, eliminarlos o registrar los responsables actuales de cada
          escuela.
        </p>
      </div>

      <Modal
        open={signerModal}
        onClose={() => setSignerModal(false)}
        title={editing ? 'Editar responsable' : 'Nuevo responsable'}
        description="Estos datos aparecerán debajo de la línea de firma en las cartas."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSignerModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" icon={<Check className="h-4 w-4" />} onClick={saveSigner}>
              {editing ? 'Guardar cambios' : 'Agregar responsable'}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Nombre completo y credencial" required>
            <Input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Sandra Santana Vidal, MA."
              autoFocus
            />
          </Field>
          <Field label="Cargo" required>
            <Input
              value={form.position}
              onChange={(event) => setForm({ ...form, position: event.target.value })}
              placeholder="Coordinadora de Psicología"
            />
          </Field>
          <Field label="Escuela o departamento">
            <Input
              value={form.school}
              onChange={(event) => setForm({ ...form, school: event.target.value })}
              placeholder="Psicología"
            />
          </Field>
          <Field label="Recinto">
            <Input
              value={form.campus}
              onChange={(event) => setForm({ ...form, campus: event.target.value })}
              placeholder="Recinto Santo Domingo Este"
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={setModal}
        onClose={() => setSetModal(false)}
        title="Nueva combinación de firmas"
        description="Seleccione uno o dos responsables. Podrá aplicarla desde el generador o desde esta pantalla."
        footer={
          <>
            <Button variant="ghost" onClick={() => setSetModal(false)}>
              Cancelar
            </Button>
            <Button
              variant="primary"
              icon={<Check className="h-4 w-4" />}
              onClick={saveSet}
              disabled={!setName.trim() || setIds.length === 0}
            >
              Guardar combinación
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Nombre de la combinación" required>
            <Input
              value={setName}
              onChange={(event) => setSetName(event.target.value)}
              placeholder="Psicología — Coordinación"
              autoFocus
            />
          </Field>
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.13em] text-white">
              Responsables <span className="text-white">(máx. 2)</span>
            </p>
            <div className="space-y-1.5">
              {signers.map((signer) => {
                const checked = setIds.includes(signer.id)
                return (
                  <button
                    key={signer.id}
                    type="button"
                    onClick={() => toggleSetSigner(signer.id)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                      checked
                        ? 'border-peach/35 bg-peach/[0.06]'
                        : 'border-white/[0.07] bg-slateblue/15 hover:border-lavender/30'
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked ? 'border-peach bg-peach text-ink' : 'border-lavender/40'
                      }`}
                    >
                      {checked && <Check className="h-2.5 w-2.5" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11.5px] font-semibold text-white">
                        {signer.name}
                      </span>
                      <span className="block truncate text-[10px] text-white">
                        {signer.position}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteSignerTarget)}
        onClose={() => setDeleteSignerTarget(null)}
        title="Eliminar responsable"
        description={`Se eliminará a ${deleteSignerTarget?.name ?? ''} y de cualquier combinación que lo incluya. Las cartas ya guardadas conservan su contenido.`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteSignerTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                if (deleteSignerTarget) deleteSigner(deleteSignerTarget.id)
                setDeleteSignerTarget(null)
                showToast('Responsable eliminado.', 'info')
              }}
            >
              Eliminar
            </Button>
          </>
        }
      />

      <Modal
        open={Boolean(deleteSetTarget)}
        onClose={() => setDeleteSetTarget(null)}
        title="Eliminar combinación"
        description="La combinación se quitará de la lista. Los responsables seguirán disponibles."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteSetTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                if (deleteSetTarget) deleteSignatureSet(deleteSetTarget)
                setDeleteSetTarget(null)
              }}
            >
              Eliminar
            </Button>
          </>
        }
      />
    </div>
  )
}
