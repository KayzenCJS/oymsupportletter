import type { LetterDraft, ValidationIssue } from '../types'

interface ChecklistItem {
  field: string
  label: string
  section: string
  value: unknown
}

export function isFilled(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'number') return Number.isFinite(value)
  return typeof value === 'string' ? value.trim().length > 0 : Boolean(value)
}

export function requiredChecklist(draft: LetterDraft): ChecklistItem[] {
  const items: ChecklistItem[] = [
    { field: 'documento.date', label: 'Fecha de emisión', section: 'Documento', value: draft.date },
    { field: 'documento.code', label: 'Código institucional', section: 'Documento', value: draft.code.number },
    { field: 'documento.subject', label: 'Asunto', section: 'Documento', value: draft.subject },
    {
      field: 'destinatario.institution',
      label: 'Institución del destinatario',
      section: 'Destinatario',
      value: draft.recipient.institution,
    },
    {
      field: 'destinatario.name',
      label: 'Nombre del destinatario',
      section: 'Destinatario',
      value: draft.recipient.greeting === 'senores' ? 'institucion' : draft.recipient.name,
    },
    {
      field: 'destinatario.position',
      label: 'Cargo del destinatario',
      section: 'Destinatario',
      value: draft.recipient.position,
    },
    { field: 'firmas.responsables', label: 'Al menos una firma', section: 'Firmas', value: draft.senderIds },
  ]

  if (draft.type === 'pasantia') {
    items.push(
      { field: 'solicitud.studentName', label: 'Nombre del estudiante', section: 'Solicitud', value: draft.data.studentName },
      { field: 'solicitud.matricula', label: 'Matrícula del estudiante', section: 'Solicitud', value: draft.data.matricula },
      { field: 'solicitud.career', label: 'Carrera', section: 'Solicitud', value: draft.data.career },
      { field: 'solicitud.trimester', label: 'Cuatrimestre', section: 'Solicitud', value: draft.data.trimester },
      {
        field: 'solicitud.duration',
        label: 'Horas o duración de la pasantía',
        section: 'Solicitud',
        value: draft.data.hours.trim() || draft.data.months.trim(),
      },
      { field: 'solicitud.school', label: 'Escuela o departamento académico', section: 'Solicitud', value: draft.data.school },
    )
  } else {
    items.push(
      { field: 'solicitud.career', label: 'Carrera', section: 'Solicitud', value: draft.data.career },
      { field: 'solicitud.modality', label: 'Modalidad o actividad académica', section: 'Solicitud', value: draft.data.modality },
      { field: 'solicitud.purpose', label: 'Propósito de la visita', section: 'Solicitud', value: draft.data.purpose },
      { field: 'solicitud.motive', label: 'Motivo de la solicitud', section: 'Solicitud', value: draft.data.motive },
      {
        field: 'solicitud.activityDescription',
        label: 'Descripción de la actividad',
        section: 'Solicitud',
        value: draft.data.activityDescription,
      },
    )
    draft.data.students.forEach((student, index) => {
      items.push({
        field: `solicitud.student.${student.id}.name`,
        label: `Nombre del estudiante ${index + 1}`,
        section: 'Solicitud',
        value: student.name,
      })
      items.push({
        field: `solicitud.student.${student.id}.matricula`,
        label: `Matrícula del estudiante ${index + 1}`,
        section: 'Solicitud',
        value: student.matricula,
      })
    })
    items.push({
      field: 'solicitud.students',
      label: 'Al menos un estudiante en la relación',
      section: 'Solicitud',
      value: draft.data.students,
    })
  }

  return items
}

export function validateDraft(draft: LetterDraft): ValidationIssue[] {
  return requiredChecklist(draft)
    .filter((item) => !isFilled(item.value))
    .map(({ field, label, section }) => ({ field, label, section }))
}

export function completionPercent(draft: LetterDraft): number {
  const checklist = requiredChecklist(draft)
  if (!checklist.length) return 100
  const filled = checklist.filter((item) => isFilled(item.value)).length
  return Math.round((filled / checklist.length) * 100)
}

export function missingBySection(issues: ValidationIssue[]): Record<string, number> {
  return issues.reduce<Record<string, number>>((acc, issue) => {
    acc[issue.section] = (acc[issue.section] ?? 0) + 1
    return acc
  }, {})
}
