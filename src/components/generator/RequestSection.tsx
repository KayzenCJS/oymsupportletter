import {
  GraduationCap,
  Plus,
  Trash2,
  Users,
  Clock3,
  FileCheck2,
  School,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { Gender } from '../../types'
import { Field } from '../ui/Field'
import { Input, Select, Textarea } from '../ui/Inputs'
import { Toggle } from '../ui/Toggle'
import { useFieldError, useValidation } from './validationContext'

function GenderField({
  value,
  onChange,
  compact,
}: {
  value: Gender
  onChange: (gender: Gender) => void
  compact?: boolean
}) {
  return (
    <Field label="Género gramatical" htmlFor={compact ? undefined : 'student-gender'} className={compact ? 'sm:w-28' : ''}>
      <Select
        value={value}
        onChange={(event) => onChange(event.target.value as Gender)}
        aria-label="Género gramatical"
      >
        <option value="F">Femenino</option>
        <option value="M">Masculino</option>
      </Select>
    </Field>
  )
}

function InternshipFields() {
  const draft = useAppStore((state) => state.draft)
  const signers = useAppStore((state) => state.signers)
  const updateData = useAppStore((state) => state.updateData)
  if (draft.type !== 'pasantia') return null
  const data = draft.data

  const nameError = useFieldError('solicitud.studentName')
  const matriculaError = useFieldError('solicitud.matricula')
  const careerError = useFieldError('solicitud.career')
  const trimesterError = useFieldError('solicitud.trimester')
  const durationError = useFieldError('solicitud.duration')
  const schoolError = useFieldError('solicitud.school')

  const schools = Array.from(new Set(signers.map((signer) => signer.school).filter(Boolean)))

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-peach/10 text-peach">
            <GraduationCap className="h-3.5 w-3.5" />
          </span>
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/90">
            Estudiante
          </h3>
        </div>
        <div className="space-y-3">
          <Field label="Nombre completo" required htmlFor="student-name" error={nameError}>
            <Input
              id="student-name"
              value={data.studentName}
              onChange={(event) => updateData({ studentName: event.target.value })}
              placeholder="Nayely Cordero Severino"
              className={nameError ? 'border-red-400/60' : ''}
            />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Matrícula" required htmlFor="student-matricula" error={matriculaError}>
              <Input
                id="student-matricula"
                value={data.matricula}
                onChange={(event) => updateData({ matricula: event.target.value })}
                placeholder="23-EPSS-6-128"
                className={matriculaError ? 'border-red-400/60' : ''}
              />
            </Field>
            <Field label="Cuatrimestre" required htmlFor="student-trimester" error={trimesterError}>
              <Input
                id="student-trimester"
                value={data.trimester}
                onChange={(event) => updateData({ trimester: event.target.value })}
                placeholder="12vo."
                className={trimesterError ? 'border-red-400/60' : ''}
              />
            </Field>
          </div>
          <Field label="Carrera" required htmlFor="student-career" error={careerError}>
            <Input
              id="student-career"
              value={data.career}
              onChange={(event) => updateData({ career: event.target.value })}
              placeholder="Licenciatura en Psicología Escolar"
              className={careerError ? 'border-red-400/60' : ''}
            />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
            <GenderField
              value={data.gender}
              onChange={(gender) => updateData({ gender })}
            />
            <div className="hidden items-end pb-1 text-[10.5px] leading-snug text-white sm:block sm:max-w-[190px]">
              Adapta la redacción: interesada/interesado, tomada/tomado, la/el pasante.
            </div>
          </div>
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-peach/10 text-peach">
            <Clock3 className="h-3.5 w-3.5" />
          </span>
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/90">
            Duración de la pasantía
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Horas" htmlFor="student-hours" error={durationError}>
            <Input
              id="student-hours"
              value={data.hours}
              onChange={(event) => updateData({ hours: event.target.value })}
              placeholder="120"
              inputMode="numeric"
              className={durationError ? 'border-red-400/60' : ''}
            />
          </Field>
          <Field label="Meses (opcional)" htmlFor="student-months">
            <Input
              id="student-months"
              value={data.months}
              onChange={(event) => updateData({ months: event.target.value })}
              placeholder="3"
              inputMode="numeric"
            />
          </Field>
        </div>
        <Field
          label="Período de realización (opcional)"
          htmlFor="student-period"
          hint="Ej.: el presente cuatrimestre, el período 2026-2027."
          className="mt-3"
        >
          <Input
            id="student-period"
            value={data.period}
            onChange={(event) => updateData({ period: event.target.value })}
            placeholder="el presente cuatrimestre"
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <Toggle
          checked={data.evaluationRequired}
          onChange={(evaluationRequired) => updateData({ evaluationRequired })}
          label="Solicitar evaluación de la pasantía"
          description="Incluye la petición de valoración de las funciones desempeñadas."
        />
        <Toggle
          checked={data.notifyDates}
          onChange={(notifyDates) => updateData({ notifyDates })}
          label="Solicitar comunicación de inicio y conclusión"
          description="Pide a la institución informar las fechas de inicio y finalización."
        />
      </div>

      <Field
        label="Escuela o departamento académico"
        required
        htmlFor="student-school"
        error={schoolError}
        hint="Se utiliza en el cierre: «poner la Escuela de … a su disposición»."
      >
        <div className="relative">
          <School className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white" />
          <Input
            id="student-school"
            value={data.school}
            onChange={(event) => updateData({ school: event.target.value })}
            placeholder="Psicología"
            list="school-options"
            className={`pl-9 ${schoolError ? 'border-red-400/60' : ''}`}
          />
          <datalist id="school-options">
            {schools.map((school) => (
              <option key={school} value={school} />
            ))}
          </datalist>
        </div>
      </Field>

      <div className="flex items-start gap-2 rounded-xl bg-lavender/[0.07] p-3 text-[11px] leading-relaxed text-white">
        <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-peach" />
        <p>
          Los nombres de estudiantes y las carreras se muestran en mayúsculas institucionales según
          la preferencia de Configuración.
        </p>
      </div>
    </div>
  )
}

function VisitFields() {
  const draft = useAppStore((state) => state.draft)
  const signers = useAppStore((state) => state.signers)
  const updateData = useAppStore((state) => state.updateData)
  const updateStudent = useAppStore((state) => state.updateStudent)
  const addStudent = useAppStore((state) => state.addStudent)
  const removeStudent = useAppStore((state) => state.removeStudent)
  if (draft.type !== 'permiso') return null
  const data = draft.data

  const careerError = useFieldError('solicitud.career')
  const modalityError = useFieldError('solicitud.modality')
  const purposeError = useFieldError('solicitud.purpose')
  const motiveError = useFieldError('solicitud.motive')
  const descriptionError = useFieldError('solicitud.activityDescription')
  const studentsError = useFieldError('solicitud.students')
  const validation = useValidation()

  const schools = Array.from(new Set(signers.map((signer) => signer.school).filter(Boolean)))
  const studentFieldError = (field: string) =>
    validation.show && validation.issues.some((issue) => issue.field === field)
      ? 'Este dato es obligatorio.'
      : undefined

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2.5 flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-peach/10 text-peach">
            <GraduationCap className="h-3.5 w-3.5" />
          </span>
          <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/90">
            Información académica
          </h3>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Carrera" required htmlFor="visit-career" error={careerError}>
              <Input
                id="visit-career"
                value={data.career}
                onChange={(event) => updateData({ career: event.target.value })}
                placeholder="Sistemas y Computación"
                className={careerError ? 'border-red-400/60' : ''}
              />
            </Field>
            <Field
              label="Modalidad o actividad"
              required
              htmlFor="visit-modality"
              error={modalityError}
            >
              <Input
                id="visit-modality"
                value={data.modality}
                onChange={(event) => updateData({ modality: event.target.value })}
                placeholder="Monográfico"
                className={modalityError ? 'border-red-400/60' : ''}
              />
            </Field>
          </div>
          <Field
            label="Propósito de la visita"
            required
            htmlFor="visit-purpose"
            error={purposeError}
            hint="Se integra en la introducción: «…para realizar un trabajo de investigación…»."
          >
            <Input
              id="visit-purpose"
              value={data.purpose}
              onChange={(event) => updateData({ purpose: event.target.value })}
              placeholder="realizar un trabajo de investigación de Monográfico"
              className={purposeError ? 'border-red-400/60' : ''}
            />
          </Field>
          <Field
            label="Motivo de la solicitud"
            required
            htmlFor="visit-motive"
            error={motiveError}
          >
            <Textarea
              id="visit-motive"
              value={data.motive}
              onChange={(event) => updateData({ motive: event.target.value })}
              placeholder="la elaboración del trabajo final de grado"
              rows={2}
              className={motiveError ? 'border-red-400/60' : ''}
            />
          </Field>
          <Field
            label="Descripción de la actividad"
            required
            htmlFor="visit-description"
            error={descriptionError}
          >
            <Textarea
              id="visit-description"
              value={data.activityDescription}
              onChange={(event) => updateData({ activityDescription: event.target.value })}
              placeholder="entrevistas al personal, observación de procesos y levantamiento de información"
              rows={3}
              className={descriptionError ? 'border-red-400/60' : ''}
            />
          </Field>
        </div>
      </div>

      <div className="h-px bg-white/[0.06]" />

      <div>
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-peach/10 text-peach">
              <Users className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/90">
              Estudiantes
            </h3>
          </div>
          <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-white">
            {data.students.length}
          </span>
        </div>

        <div className="space-y-2.5">
          {data.students.map((student, index) => {
            const nameError = studentFieldError(`solicitud.student.${student.id}.name`)
            const matriculaError = studentFieldError(`solicitud.student.${student.id}.matricula`)
            return (
              <div
                key={student.id}
                className="rounded-xl border border-white/[0.07] bg-slateblue/15 p-3"
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                    Estudiante {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeStudent(student.id)}
                    disabled={data.students.length === 1}
                    className="rounded-md p-1 text-white transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-30"
                    title="Eliminar estudiante"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="space-y-2">
                  <Input
                    value={student.name}
                    onChange={(event) => updateStudent(student.id, { name: event.target.value })}
                    placeholder="Nombre completo"
                    aria-label={`Nombre del estudiante ${index + 1}`}
                    className={nameError ? 'border-red-400/60' : ''}
                  />
                  <div className="flex gap-2">
                    <Input
                      value={student.matricula}
                      onChange={(event) =>
                        updateStudent(student.id, { matricula: event.target.value })
                      }
                      placeholder="Matrícula"
                      aria-label={`Matrícula del estudiante ${index + 1}`}
                      className={`flex-1 ${matriculaError ? 'border-red-400/60' : ''}`}
                    />
                    <Select
                      value={student.gender}
                      onChange={(event) =>
                        updateStudent(student.id, { gender: event.target.value as Gender })
                      }
                      className="w-28"
                      aria-label={`Género del estudiante ${index + 1}`}
                    >
                      <option value="F">Femenino</option>
                      <option value="M">Masculino</option>
                    </Select>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {studentsError && (
          <p className="mt-2 text-[11px] text-red-300">Agregue al menos un estudiante.</p>
        )}

        <button
          type="button"
          onClick={addStudent}
          className="mt-2.5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-lavender/35 text-[11.5px] font-semibold text-white transition-all hover:border-peach/60 hover:bg-peach/[0.04] hover:text-peach"
        >
          <Plus className="h-3.5 w-3.5" />
          Agregar estudiante
        </button>
      </div>

      <Field
        label="Escuela o departamento académico"
        htmlFor="visit-school"
        hint="Opcional. Se utiliza en la firma y en el cierre cuando corresponda."
      >
        <Input
          id="visit-school"
          value={data.school}
          onChange={(event) => updateData({ school: event.target.value })}
          placeholder="Ingeniería en Sistemas"
          list="visit-school-options"
        />
        <datalist id="visit-school-options">
          {schools.map((school) => (
            <option key={school} value={school} />
          ))}
        </datalist>
      </Field>

      <div className="flex items-start gap-2 rounded-xl bg-lavender/[0.07] p-3 text-[11px] leading-relaxed text-white">
        <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-peach" />
        <p>
          La relación se numera automáticamente en la carta y se alinea con la matrícula de cada
          estudiante. Puede agregar tantos como necesite.
        </p>
      </div>
    </div>
  )
}

export function RequestSection() {
  const draft = useAppStore((state) => state.draft)
  return draft.type === 'pasantia' ? <InternshipFields /> : <VisitFields />
}
