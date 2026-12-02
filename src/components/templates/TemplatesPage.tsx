import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  FileCode2,
  LayoutTemplate,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { GreetingMode, HeaderStyle, LetterTypeId } from '../../types'
import { PageHeader } from '../layout/PageHeader'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { Field } from '../ui/Field'
import { Input, Select } from '../ui/Inputs'
import { Toggle } from '../ui/Toggle'

const TYPE_ICONS: Record<LetterTypeId, typeof BriefcaseBusiness> = {
  pasantia: BriefcaseBusiness,
  permiso: Building2,
}

const GREETINGS: Array<{ value: GreetingMode; label: string }> = [
  { value: 'auto', label: 'Automático según tratamiento' },
  { value: 'senor', label: 'Señor:' },
  { value: 'senora', label: 'Señora:' },
  { value: 'senores', label: 'Señores:' },
  { value: 'distinguido', label: 'Distinguido señor:' },
  { value: 'distinguida', label: 'Distinguida señora:' },
]

const HEADER_STYLES: Array<{ value: HeaderStyle; label: string }> = [
  { value: 'formal', label: 'Formal (Señor/a:)' },
  { value: 'memo', label: 'Memorándum (Al / De / Asunto)' },
]

const FIELD_SUMMARY: Record<LetterTypeId, string[]> = {
  pasantia: [
    'Destinatario y tratamiento',
    'Estudiante, matrícula y carrera',
    'Cuatrimestre y género gramatical',
    'Horas, meses y período',
    'Evaluación y comunicación de fechas',
    'Escuela de procedencia',
  ],
  permiso: [
    'Destinatario y tratamiento',
    'Carrera y modalidad académica',
    'Propósito, motivo y actividad',
    'Relación numerada de estudiantes',
    'Matrículas y género',
    'Cierre legal y firmas',
  ],
}

export function TemplatesPage() {
  const templates = useAppStore((state) => state.templates)
  const updateTemplate = useAppStore((state) => state.updateTemplate)
  const resetTemplate = useAppStore((state) => state.resetTemplate)
  const setType = useAppStore((state) => state.setType)
  const setRoute = useAppStore((state) => state.setRoute)
  const showToast = useAppStore((state) => state.showToast)

  const handleUse = (type: LetterTypeId) => {
    setType(type)
    setRoute('generador')
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <PageHeader
        eyebrow="Formatos institucionales"
        title="Plantillas de cartas"
        description="Administre el asunto, el saludo, el estilo de encabezado y las cláusulas de cada formato. Los cambios se aplican al generador y a las nuevas versiones del cuerpo."
        actions={
          <Badge tone="blue">
            <LayoutTemplate className="h-3 w-3" />
            2 formatos activos
          </Badge>
        }
      />

      <div className="mt-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
        {(Object.keys(templates) as LetterTypeId[]).map((type) => {
          const template = templates[type]
          const Icon = TYPE_ICONS[type]
          return (
            <section
              key={type}
              className={`overflow-hidden rounded-3xl border bg-panel/60 ${
                template.enabled ? 'border-white/[0.07]' : 'border-red-400/15 opacity-80'
              }`}
            >
              <div className="flex items-start gap-3 border-b border-white/[0.06] p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-peach/10 text-peach">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-white">{template.name}</h2>
                    {template.enabled ? (
                      <Badge tone="green">Activa</Badge>
                    ) : (
                      <Badge tone="red">Deshabilitada</Badge>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-white">
                    {template.description}
                  </p>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div className="flex flex-wrap gap-1.5">
                  {FIELD_SUMMARY[type].map((field) => (
                    <span
                      key={field}
                      className="rounded-md border border-white/[0.07] bg-slateblue/20 px-2 py-1 text-[10px] text-white"
                    >
                      {field}
                    </span>
                  ))}
                </div>

                <Field label="Asunto predeterminado" required>
                  <Input
                    value={template.subject}
                    onChange={(event) => updateTemplate(type, { subject: event.target.value })}
                    placeholder={type === 'pasantia' ? 'Solicitud Pasantía.' : 'Solicitud de Permiso.'}
                  />
                </Field>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Saludo institucional">
                    <Select
                      value={template.greeting}
                      onChange={(event) =>
                        updateTemplate(type, { greeting: event.target.value as GreetingMode })
                      }
                    >
                      {GREETINGS.map((greeting) => (
                        <option key={greeting.value} value={greeting.value}>
                          {greeting.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Estilo de encabezado">
                    <Select
                      value={template.headerStyle}
                      onChange={(event) =>
                        updateTemplate(type, { headerStyle: event.target.value as HeaderStyle })
                      }
                    >
                      {HEADER_STYLES.map((style) => (
                        <option key={style.value} value={style.value}>
                          {style.label}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <Toggle
                    checked={template.enabled}
                    onChange={(enabled) => updateTemplate(type, { enabled })}
                    label="Formato habilitado"
                    description="Si se deshabilita, no podrá seleccionarse en el generador."
                  />
                  <Toggle
                    checked={template.showSenderLine}
                    onChange={(showSenderLine) => updateTemplate(type, { showSenderLine })}
                    label="Mostrar línea «De:»"
                    description="Incluye los nombres de los firmantes en el bloque del destinatario."
                  />
                  {type === 'permiso' && (
                    <Toggle
                      checked={template.includeLegalClosing}
                      onChange={(includeLegalClosing) =>
                        updateTemplate(type, { includeLegalClosing })
                      }
                      label="Incluir cierre legal"
                      description="Añade la fórmula «La misma se expide a solicitud de la parte interesada…»."
                    />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={() => handleUse(type)}
                  >
                    Usar este formato
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<RotateCcw className="h-3.5 w-3.5" />}
                    onClick={() => {
                      resetTemplate(type)
                      showToast('Plantilla restablecida a los valores institucionales.')
                    }}
                  >
                    Restablecer
                  </Button>
                  <span className="ml-auto text-[9.5px] text-white">
                    Actualizada {template.updatedAt}
                  </span>
                </div>
              </div>
            </section>
          )
        })}
      </div>

      <section className="mt-6 overflow-hidden rounded-3xl border border-white/[0.07] bg-gradient-to-br from-panel/80 to-navy/40 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-peach">
              <FileCode2 className="h-4 w-4" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em]">
                Arquitectura modular
              </span>
            </div>
            <h2 className="mt-2 text-[18px] font-semibold text-white">
              Nuevos formatos sin reescribir la aplicación
            </h2>
            <p className="mt-1.5 text-[12px] leading-relaxed text-white">
              Cada tipo de solicitud registra su configuración, sus campos específicos y sus reglas
              de redacción. La vista previa, las firmas, la numeración y las exportaciones son
              componentes compartidos, por lo que un nuevo formato solo requiere una nueva entrada
              en el registro de plantillas y su generador de cuerpo.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {[
                ['1', 'Registro', 'Metadatos, asunto y opciones del formato.'],
                ['2', 'Campos', 'Formulario dinámico según el tipo de solicitud.'],
                ['3', 'Reglas', 'Generación local o proveedor de IA seguro.'],
              ].map(([step, title, text]) => (
                <div key={step} className="rounded-xl border border-white/[0.06] bg-ink/30 p-3">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-peach/15 text-[10px] font-bold text-peach">
                    {step}
                  </span>
                  <p className="mt-2 text-[11.5px] font-semibold text-white">{title}</p>
                  <p className="mt-0.5 text-[10px] leading-snug text-white">{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="w-full shrink-0 rounded-2xl border border-white/[0.06] bg-ink/40 p-4 lg:w-[300px]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-peach" />
              <p className="text-[11px] font-semibold text-white">Motor de generación</p>
            </div>
            <ul className="mt-2.5 space-y-2">
              {[
                'Reglas locales con variantes de redacción',
                'Datos estrictos: no inventa información',
                'Edición manual con prevalencia',
                'Proveedor de IA opcional vía backend',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-[10.5px] text-white">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400/80" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-3 rounded-lg bg-slateblue/25 px-2.5 py-2 font-mono text-[9.5px] leading-relaxed text-white">
              src/lib/generation/
              <br />
              src/data/defaults.ts
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
