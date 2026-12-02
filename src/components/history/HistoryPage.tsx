import { useMemo, useState } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  Filter,
  History,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { LetterStatus, LetterTypeId } from '../../types'
import { longDate } from '../../lib/dates'
import { PageHeader } from '../layout/PageHeader'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Input, Select } from '../ui/Inputs'
import { Modal } from '../ui/Modal'

const STATUS_META: Record<LetterStatus, { label: string; tone: 'amber' | 'blue' | 'green' }> = {
  borrador: { label: 'Borrador', tone: 'amber' },
  guardada: { label: 'Guardada', tone: 'blue' },
  final: { label: 'Final', tone: 'green' },
}

function StatusBadge({ status }: { status: LetterStatus }) {
  const meta = STATUS_META[status]
  return <Badge tone={meta.tone}>{meta.label}</Badge>
}

export function HistoryPage() {
  const history = useAppStore((state) => state.history)
  const loadLetter = useAppStore((state) => state.loadLetter)
  const duplicateLetter = useAppStore((state) => state.duplicateLetter)
  const deleteLetter = useAppStore((state) => state.deleteLetter)
  const setLetterStatus = useAppStore((state) => state.setLetterStatus)
  const setRoute = useAppStore((state) => state.setRoute)

  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | LetterTypeId>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | LetterStatus>('all')
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('es')
    return [...history]
      .filter((letter) => (typeFilter === 'all' ? true : letter.type === typeFilter))
      .filter((letter) => (statusFilter === 'all' ? true : letter.status === statusFilter))
      .filter((letter) => {
        if (!normalized) return true
        const haystack = [
          letter.code.org,
          letter.code.campus,
          letter.code.department,
          letter.code.type,
          letter.code.number,
          letter.recipient.name,
          letter.recipient.institution,
          letter.subject,
        ]
          .join(' ')
          .toLocaleLowerCase('es')
        return haystack.includes(normalized)
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [history, query, typeFilter, statusFilter])

  const stats = useMemo(
    () => ({
      total: history.length,
      drafts: history.filter((letter) => letter.status === 'borrador').length,
      finals: history.filter((letter) => letter.status === 'final').length,
    }),
    [history],
  )

  const deleteTargetLetter = history.find((letter) => letter.id === deleteTarget)

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageHeader
        eyebrow="Archivo documental"
        title="Historial de cartas"
        description="Consulte, retome, duplique o elimine las comunicaciones guardadas en este navegador. Cada carta conserva su código, sus firmas y la versión del cuerpo con la que fue guardada."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setRoute('generador')}
          >
            Nueva carta
          </Button>
        }
      />

      <div className="mt-6 grid grid-cols-3 gap-3">
        {[
          { label: 'Total', value: stats.total, icon: FileText, tone: 'text-white' },
          { label: 'Borradores', value: stats.drafts, icon: History, tone: 'text-amber-200' },
          { label: 'Finales', value: stats.finals, icon: CheckCircle2, tone: 'text-emerald-300' },
        ].map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/[0.06] bg-panel/65 px-4 py-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.13em] text-white">
                  {stat.label}
                </span>
                <Icon className={`h-3.5 w-3.5 ${stat.tone}`} />
              </div>
              <p className="mt-1.5 text-[22px] font-semibold tabular-nums text-white">{stat.value}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex flex-col gap-2 rounded-2xl border border-white/[0.06] bg-panel/55 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por código, destinatario o institución…"
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value as 'all' | LetterTypeId)}
            aria-label="Filtrar por tipo"
            className="w-full sm:w-40"
          >
            <option value="all">Todos los tipos</option>
            <option value="pasantia">Pasantía</option>
            <option value="permiso">Permiso / Visita</option>
          </Select>
          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'all' | LetterStatus)}
            aria-label="Filtrar por estado"
            className="w-full sm:w-36"
          >
            <option value="all">Todos los estados</option>
            <option value="borrador">Borradores</option>
            <option value="guardada">Guardadas</option>
            <option value="final">Finales</option>
          </Select>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[10.5px] text-white">
        <Filter className="h-3 w-3" />
        {filtered.length} de {history.length} carta{history.length === 1 ? '' : 's'}
      </div>

      {history.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-lavender/20 bg-panel/30 px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-peach/10 text-peach">
            <History className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">Aún no hay cartas guardadas</h2>
          <p className="mt-1.5 max-w-md text-[12px] leading-relaxed text-white">
            Cree una comunicación en el generador y guárdela como borrador o versión guardada. Aquí
            podrá retomarla y conservar su código institucional.
          </p>
          <Button
            variant="primary"
            className="mt-5"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setRoute('generador')}
          >
            Crear primera carta
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-lavender/20 bg-panel/30 px-6 py-14 text-center">
          <p className="text-[13px] font-semibold text-white">Sin resultados</p>
          <p className="mt-1 text-[11.5px] text-white">
            Pruebe con otro término o restablezca los filtros.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => {
              setQuery('')
              setTypeFilter('all')
              setStatusFilter('all')
            }}
          >
            Restablecer filtros
          </Button>
        </div>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-white/[0.06] bg-panel/55">
          <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_110px_120px_150px] gap-3 border-b border-white/[0.06] px-4 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.13em] text-white md:grid">
            <span>Código / tipo</span>
            <span>Destinatario</span>
            <span>Fecha</span>
            <span>Estado</span>
            <span className="text-right">Acciones</span>
          </div>

          {filtered.map((letter) => {
            const isPasantia = letter.type === 'pasantia'
            return (
              <div
                key={letter.id}
                className="border-b border-white/[0.045] px-4 py-3 transition-colors last:border-b-0 hover:bg-white/[0.02]"
              >
                <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.6fr)_110px_120px_150px] md:items-center">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isPasantia
                          ? 'bg-peach/10 text-peach'
                          : 'bg-lavender/15 text-[#b9c0e6]'
                      }`}
                    >
                      {isPasantia ? (
                        <BriefcaseBusiness className="h-4 w-4" />
                      ) : (
                        <Building2 className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[11.5px] font-semibold text-peach">
                        {[letter.code.org, letter.code.campus, letter.code.department, letter.code.type, letter.code.number].filter(Boolean).join('-')}
                      </p>
                      <p className="truncate text-[10px] text-white">
                        {isPasantia ? 'Pasantía' : 'Permiso / Visita'}
                      </p>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-[12px] font-semibold text-white">
                      {letter.recipient.institution || letter.recipient.name || 'Sin destinatario'}
                    </p>
                    <p className="truncate text-[10.5px] text-white">
                      {[letter.recipient.name, letter.recipient.position].filter(Boolean).join(' · ') || letter.subject}
                    </p>
                  </div>

                  <div>
                    <p className="text-[11px] text-white/85">{longDate(letter.date)}</p>
                    <p className="text-[9.5px] text-white">
                      Act. {new Date(letter.updatedAt).toLocaleDateString('es-DO')}
                    </p>
                  </div>

                  <div>
                    <StatusBadge status={letter.status} />
                  </div>

                  <div className="flex items-center gap-1 md:justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Eye className="h-3.5 w-3.5" />}
                      onClick={() => loadLetter(letter.id)}
                      title="Abrir en el generador"
                      className="!px-2"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Copy className="h-3.5 w-3.5" />}
                      onClick={() => duplicateLetter(letter.id)}
                      title="Duplicar como nuevo borrador"
                      className="!px-2"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      onClick={() =>
                        setLetterStatus(letter.id, letter.status === 'final' ? 'guardada' : 'final')
                      }
                      title={letter.status === 'final' ? 'Quitar estado final' : 'Marcar como final'}
                      className="!px-2"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => setDeleteTarget(letter.id)}
                      title="Eliminar"
                      className="!px-2 hover:!text-red-300"
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-5 flex items-start gap-2 rounded-2xl border border-white/[0.05] bg-panel/35 p-3.5 text-[10.5px] leading-relaxed text-white">
        <History className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
        <p>
          El historial se conserva en el almacenamiento local del navegador. Puede exportar un
          respaldo completo desde Configuración antes de limpiar los datos del equipo.
        </p>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Eliminar carta del historial"
        description={`Se eliminará la carta ${deleteTargetLetter ? [deleteTargetLetter.code.org, deleteTargetLetter.code.campus, deleteTargetLetter.code.department, deleteTargetLetter.code.type, deleteTargetLetter.code.number].join('-') : ''}. Esta acción no se puede deshacer.`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                if (deleteTarget) deleteLetter(deleteTarget)
                setDeleteTarget(null)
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
