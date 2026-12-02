import { Building2, Info } from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { GreetingMode, InstitutionType } from '../../types'
import { Field } from '../ui/Field'
import { Input, Select } from '../ui/Inputs'
import { useFieldError } from './validationContext'

const TREATMENTS = [
  'Lic.',
  'Licda.',
  'Ing.',
  'Dra.',
  'Dr.',
  'Arq.',
  'Sr.',
  'Sra.',
  'Señor',
  'Señora',
  'Distinguido',
  'Distinguida',
]

const INSTITUTION_TYPES: InstitutionType[] = [
  'Empresa',
  'Institución',
  'Hospital',
  'Centro Educativo',
  'Centro de Salud',
  'Universidad',
  'Entidad',
  'Organización',
  'Otro',
]

const GREETINGS: Array<{ value: GreetingMode; label: string }> = [
  { value: 'auto', label: 'Automático según tratamiento' },
  { value: 'senor', label: 'Señor:' },
  { value: 'senora', label: 'Señora:' },
  { value: 'senores', label: 'Señores:' },
  { value: 'distinguido', label: 'Distinguido señor:' },
  { value: 'distinguida', label: 'Distinguida señora:' },
]

export function RecipientSection() {
  const draft = useAppStore((state) => state.draft)
  const updateRecipient = useAppStore((state) => state.updateRecipient)
  const nameError = useFieldError('destinatario.name')
  const positionError = useFieldError('destinatario.position')
  const institutionError = useFieldError('destinatario.institution')
  const recipient = draft.recipient

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[110px_minmax(0,1fr)]">
        <Field label="Tratamiento" htmlFor="treatment">
          <Select
            id="treatment"
            value={recipient.treatment}
            onChange={(event) => updateRecipient({ treatment: event.target.value })}
          >
            <option value="">Sin tratamiento</option>
            {TREATMENTS.map((treatment) => (
              <option key={treatment} value={treatment}>
                {treatment}
              </option>
            ))}
          </Select>
        </Field>
        <Field
          label="Nombre completo"
          required
          htmlFor="recipient-name"
          error={nameError}
          hint={recipient.greeting === 'senores' ? 'No requerido cuando el saludo es «Señores:».' : undefined}
        >
          <Input
            id="recipient-name"
            value={recipient.name}
            onChange={(event) => updateRecipient({ name: event.target.value })}
            placeholder="Wendy Ramírez"
            className={nameError ? 'border-red-400/60' : ''}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Cargo" required htmlFor="recipient-position" error={positionError}>
          <Input
            id="recipient-position"
            value={recipient.position}
            onChange={(event) => updateRecipient({ position: event.target.value })}
            placeholder="Directora"
            className={positionError ? 'border-red-400/60' : ''}
          />
        </Field>
        <Field label="Departamento" htmlFor="recipient-department">
          <Input
            id="recipient-department"
            value={recipient.department}
            onChange={(event) => updateRecipient({ department: event.target.value })}
            placeholder="Departamento de Psicología"
          />
        </Field>
      </div>

      <Field
        label="Empresa o institución"
        required
        htmlFor="recipient-institution"
        error={institutionError}
      >
        <div className="relative">
          <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
          <Input
            id="recipient-institution"
            value={recipient.institution}
            onChange={(event) => updateRecipient({ institution: event.target.value })}
            placeholder="CENTRO DE EDUCACION ESPECIAL SAN LORENZO"
            className={`pl-9 ${institutionError ? 'border-red-400/60' : ''}`}
          />
        </div>
      </Field>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field
          label="Tipo de institución"
          htmlFor="institution-type"
          hint="Ajusta la redacción: ese Hospital, ese centro educativo, esa Empresa."
        >
          <Select
            id="institution-type"
            value={recipient.institutionType}
            onChange={(event) =>
              updateRecipient({ institutionType: event.target.value as InstitutionType })
            }
          >
            {INSTITUTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Saludo" htmlFor="greeting">
          <Select
            id="greeting"
            value={recipient.greeting}
            onChange={(event) => updateRecipient({ greeting: event.target.value as GreetingMode })}
          >
            {GREETINGS.map((greeting) => (
              <option key={greeting.value} value={greeting.value}>
                {greeting.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Atención" htmlFor="recipient-attention" hint="Opcional.">
          <Input
            id="recipient-attention"
            value={recipient.attention}
            onChange={(event) => updateRecipient({ attention: event.target.value })}
            placeholder="Lic. Francia Pimentel"
          />
        </Field>
        <Field label="Vía" htmlFor="recipient-via" hint="Opcional.">
          <Input
            id="recipient-via"
            value={recipient.via}
            onChange={(event) => updateRecipient({ via: event.target.value })}
            placeholder="Lic. Ariel Paulino"
          />
        </Field>
      </div>

      {draft.headerStyle === 'memo' && (
        <div className="flex items-start gap-2 rounded-xl bg-lavender/[0.07] p-3 text-[11px] leading-relaxed text-white">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-peach" />
          <p>
            El formato está configurado con encabezado tipo memorándum (Al / De / Asunto). Puede
            cambiarlo en <span className="font-semibold text-white/90">Plantillas</span>.
          </p>
        </div>
      )}
    </div>
  )
}
