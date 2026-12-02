import { useRef, useState } from 'react'
import {
  AlertTriangle,
  Bot,
  Building2,
  Check,
  Database,
  Download,
  Hash,
  KeyRound,
  RefreshCcw,
  Server,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { LetterTypeId } from '../../types'
import { composeCode } from '../../lib/numbering'
import { PageHeader } from '../layout/PageHeader'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Input, Select } from '../ui/Inputs'
import { Modal } from '../ui/Modal'
import { Toggle } from '../ui/Toggle'

function SectionCard({
  icon,
  title,
  description,
  children,
  aside,
}: {
  icon: React.ReactNode
  title: string
  description: string
  children: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border border-white/[0.07] bg-panel/55 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-peach/10 text-peach">
            {icon}
          </span>
          <div>
            <h2 className="text-[15px] font-semibold text-white">{title}</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-white">{description}</p>
          </div>
        </div>
        {aside}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function SettingsPage() {
  const settings = useAppStore((state) => state.settings)
  const draft = useAppStore((state) => state.draft)
  const history = useAppStore((state) => state.history)
  const signers = useAppStore((state) => state.signers)
  const signatureSets = useAppStore((state) => state.signatureSets)
  const updateInstitution = useAppStore((state) => state.updateInstitution)
  const updateNumbering = useAppStore((state) => state.updateNumbering)
  const updatePreferences = useAppStore((state) => state.updatePreferences)
  const updateAI = useAppStore((state) => state.updateAI)
  const exportData = useAppStore((state) => state.exportData)
  const importData = useAppStore((state) => state.importData)
  const clearAllData = useAppStore((state) => state.clearAllData)
  const showToast = useAppStore((state) => state.showToast)

  const fileRef = useRef<HTMLInputElement>(null)
  const [clearOpen, setClearOpen] = useState(false)

  const institution = settings.institution
  const numbering = settings.numbering

  const handleExport = () => {
    const blob = new Blob([exportData()], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `om-letter-studio-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    URL.revokeObjectURL(url)
    showToast('Respaldo exportado correctamente.')
  }

  const handleImport = async (file: File | undefined) => {
    if (!file) return
    const text = await file.text()
    importData(text)
    if (fileRef.current) fileRef.current.value = ''
  }

  const updateDefault = (type: LetterTypeId, patch: Partial<{ department: string; type: string }>) => {
    updateNumbering({
      defaults: {
        ...numbering.defaults,
        [type]: { ...numbering.defaults[type], ...patch },
      },
    })
  }

  const counterEntries = Object.entries(numbering.counters)

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageHeader
        eyebrow="Preferencias del sistema"
        title="Configuración"
        description="Datos institucionales, estructura de numeración, preferencias de redacción y administración de la información local."
        actions={
          <Badge tone="green">
            <ShieldCheck className="h-3 w-3" />
            Almacenamiento local
          </Badge>
        }
      />

      <div className="mt-6 space-y-4">
        <SectionCard
          icon={<Building2 className="h-4 w-4" />}
          title="Datos institucionales"
          description="Encabezado, ubicación y datos de contacto que aparecen en las comunicaciones."
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Encabezado de la carta" required className="sm:col-span-2">
              <Input
                value={institution.header}
                onChange={(event) => updateInstitution({ header: event.target.value })}
                placeholder="Recinto Santo Domingo Este"
              />
            </Field>
            <Field label="Recinto">
              <Input
                value={institution.campus}
                onChange={(event) => updateInstitution({ campus: event.target.value })}
                placeholder="Recinto Santo Domingo Este"
              />
            </Field>
            <Field label="Ciudad">
              <Input
                value={institution.city}
                onChange={(event) => updateInstitution({ city: event.target.value })}
                placeholder="Santo Domingo Este"
              />
            </Field>
            <Field label="Provincia">
              <Input
                value={institution.province}
                onChange={(event) => updateInstitution({ province: event.target.value })}
                placeholder="Santo Domingo"
              />
            </Field>
            <Field label="País">
              <Input
                value={institution.country}
                onChange={(event) => updateInstitution({ country: event.target.value })}
                placeholder="República Dominicana"
              />
            </Field>
            <Field label="Dirección" className="sm:col-span-2">
              <Input
                value={institution.address}
                onChange={(event) => updateInstitution({ address: event.target.value })}
                placeholder="Dirección del recinto (opcional)"
              />
            </Field>
            <Field label="Teléfono">
              <Input
                value={institution.phone}
                onChange={(event) => updateInstitution({ phone: event.target.value })}
                placeholder="(809) 000-0000"
              />
            </Field>
            <Field label="Correo electrónico">
              <Input
                value={institution.email}
                onChange={(event) => updateInstitution({ email: event.target.value })}
                placeholder="recinto@udoym.edu.do"
              />
            </Field>
            <Field label="Sitio web" className="sm:col-span-2">
              <Input
                value={institution.website}
                onChange={(event) => updateInstitution({ website: event.target.value })}
                placeholder="www.udoym.edu.do"
              />
            </Field>
          </div>
        </SectionCard>

        <SectionCard
          icon={<Hash className="h-4 w-4" />}
          title="Numeración institucional"
          description="Estructura del código, contadores y asignación automática del correlativo."
          aside={
            <div className="rounded-xl border border-dashed border-lavender/25 bg-ink/40 px-3 py-2 text-right">
              <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-white">
                Código actual
              </p>
              <p className="font-mono text-[12px] font-semibold text-peach">
                {composeCode(draft.code) || '—'}
              </p>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Organización">
              <Input
                value={numbering.orgPrefix}
                onChange={(event) => updateNumbering({ orgPrefix: event.target.value })}
                placeholder="O&M"
              />
            </Field>
            <Field label="Sigla del recinto">
              <Input
                value={numbering.campusCode}
                onChange={(event) => updateNumbering({ campusCode: event.target.value })}
                placeholder="SDE"
              />
            </Field>
            <Field label="Relleno del número" hint="0 = sin ceros a la izquierda.">
              <Select
                value={numbering.padding}
                onChange={(event) => updateNumbering({ padding: Number(event.target.value) })}
              >
                {[0, 1, 2, 3, 4].map((padding) => (
                  <option key={padding} value={padding}>
                    {padding === 0 ? 'Sin relleno' : `${padding} dígitos`}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(['pasantia', 'permiso'] as LetterTypeId[]).map((type) => (
              <div key={type} className="rounded-xl border border-white/[0.06] bg-ink/25 p-3">
                <p className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white">
                  {type === 'pasantia' ? 'Pasantía' : 'Permiso / Visita'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Departamento">
                    <Input
                      value={numbering.defaults[type].department}
                      onChange={(event) => updateDefault(type, { department: event.target.value })}
                      placeholder="EP"
                    />
                  </Field>
                  <Field label="Tipo">
                    <Input
                      value={numbering.defaults[type].type}
                      onChange={(event) => updateDefault(type, { type: event.target.value })}
                      placeholder="EP"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <Toggle
              checked={numbering.auto}
              onChange={(auto) => updateNumbering({ auto })}
              label="Asignación automática del correlativo"
              description="Los nuevos borradores reciben el siguiente número disponible según los contadores y el historial."
            />
          </div>

          <div className="mt-4 rounded-xl border border-white/[0.06] bg-ink/25 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white">
                Contadores registrados
              </p>
              <Button
                variant="ghost"
                size="sm"
                icon={<RefreshCcw className="h-3 w-3" />}
                onClick={() => {
                  updateNumbering({ counters: {} })
                  showToast('Contadores reiniciados. El próximo número se calculará desde el historial.', 'info')
                }}
              >
                Reiniciar
              </Button>
            </div>
            {counterEntries.length === 0 ? (
              <p className="mt-1.5 text-[11px] text-white">Sin contadores registrados.</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {counterEntries.map(([key, value]) => (
                  <span
                    key={key}
                    className="rounded-md border border-white/[0.07] bg-slateblue/20 px-2 py-1 font-mono text-[10px] text-white"
                  >
                    {key} → {value}
                  </span>
                ))}
              </div>
            )}
          </div>
        </SectionCard>

        <SectionCard
          icon={<SlidersHorizontal className="h-4 w-4" />}
          title="Preferencias de redacción"
          description="Ajustes de presentación aplicados a la vista previa y a las exportaciones."
        >
          <div className="grid grid-cols-1 gap-2.5">
            <Toggle
              checked={settings.preferences.uppercaseStudentNames}
              onChange={(uppercaseStudentNames) => updatePreferences({ uppercaseStudentNames })}
              label="Nombres de estudiantes en mayúsculas"
              description="Sigue el estilo de los formatos institucionales de referencia."
            />
            <Toggle
              checked={settings.preferences.showContactInHeader}
              onChange={(showContactInHeader) => updatePreferences({ showContactInHeader })}
              label="Mostrar datos de contacto en el encabezado"
              description="Añade dirección, teléfono, correo y sitio web debajo del nombre del recinto."
            />
          </div>
        </SectionCard>

        <SectionCard
          icon={<Bot className="h-4 w-4" />}
          title="Integración de IA (opcional)"
          description="La generación local funciona sin conexión. La IA se utiliza solo si se habilita y el backend seguro está disponible."
          aside={
            settings.ai.enabled ? <Badge tone="green">Habilitada</Badge> : <Badge tone="neutral">Deshabilitada</Badge>
          }
        >
          <div className="space-y-3">
            <Toggle
              checked={settings.ai.enabled}
              onChange={(enabled) => updateAI({ enabled })}
              label="Permitir generación con IA"
              description="Añade el botón «Generar con IA» en la sección Cuerpo de la carta."
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Endpoint del backend" hint="Ruta relativa o URL del proxy seguro.">
                <Input
                  value={settings.ai.endpoint}
                  onChange={(event) => updateAI({ endpoint: event.target.value })}
                  placeholder="/api/ai/generate"
                />
              </Field>
              <Field label="Modelo (opcional)" hint="El servidor puede sobrescribirlo con una variable de entorno.">
                <Input
                  value={settings.ai.model}
                  onChange={(event) => updateAI({ model: event.target.value })}
                  placeholder="gpt-4o-mini"
                />
              </Field>
            </div>
            <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-3">
              <div className="flex items-start gap-2">
                <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                <div>
                  <p className="text-[11px] font-semibold text-amber-100">
                    La clave de API nunca se guarda en el navegador
                  </p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-amber-100/70">
                    Configure <span className="font-mono">OPENAI_API_KEY</span> en el servidor y
                    ejecute <span className="font-mono">npm run ai-proxy</span>. El frontend solo
                    envía los datos de la carta al proxy; el proxy construye el prompt y llama al
                    proveedor.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          icon={<Database className="h-4 w-4" />}
          title="Datos y respaldo"
          description="Exporte un respaldo completo, importe una copia o restablezca la aplicación."
        >
          <div className="grid grid-cols-3 gap-2">
            {[
              ['Cartas', history.length],
              ['Responsables', signers.length],
              ['Combinaciones', signatureSets.length],
            ].map(([label, value]) => (
              <div key={label as string} className="rounded-xl border border-white/[0.06] bg-ink/25 p-3 text-center">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-white">
                  {label}
                </p>
                <p className="mt-1 text-[18px] font-semibold tabular-nums text-white">{value}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<Download className="h-3.5 w-3.5" />}
              onClick={handleExport}
            >
              Exportar respaldo JSON
            </Button>
            <Button
              variant="secondary"
              size="sm"
              icon={<Upload className="h-3.5 w-3.5" />}
              onClick={() => fileRef.current?.click()}
            >
              Importar respaldo
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(event) => void handleImport(event.target.files?.[0])}
            />
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setClearOpen(true)}
              className="sm:ml-auto"
            >
              Restablecer todo
            </Button>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-lavender/[0.07] p-3 text-[10.5px] leading-relaxed text-white">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/80" />
            <p>
              Las cartas, firmas y configuraciones se almacenan en <span className="font-mono">localStorage</span> de
              este navegador. Exporte un respaldo periódicamente y elimine los datos si utiliza un
              equipo compartido.
            </p>
          </div>
        </SectionCard>

        <div className="flex items-start gap-2 rounded-2xl border border-white/[0.05] bg-panel/30 p-3.5 text-[10.5px] leading-relaxed text-white">
          <Server className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            O&M Letter Studio v1.0 · Generación local con plantillas institucionales. La integración
            de IA es opcional y requiere el proxy seguro incluido en <span className="font-mono">server/ai-proxy.mjs</span>.
          </p>
        </div>
      </div>

      <Modal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Restablecer todos los datos"
        description="Se eliminarán el historial, los responsables, las combinaciones, las plantillas personalizadas y la configuración. Esta acción no se puede deshacer."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={<AlertTriangle className="h-4 w-4" />}
              onClick={() => {
                clearAllData()
                setClearOpen(false)
              }}
            >
              Restablecer todo
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/[0.05] p-3 text-[11px] leading-relaxed text-red-200/85">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Recomendamos exportar un respaldo JSON antes de continuar.</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          icon={<Download className="h-3.5 w-3.5" />}
          onClick={handleExport}
        >
          Exportar respaldo ahora
        </Button>
      </Modal>
    </div>
  )
}
