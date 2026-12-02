import type { AppSettings, LetterDraft, Signer, Student, TemplateConfig } from '../types'
import { legalDate, longDate } from './dates'
import {
  formatStudentName,
  greetingFor,
  quoteInstitution,
  recipientLine,
  joinNatural,
} from './format'
import { composeCode } from './numbering'
import { splitParagraphs } from './generation'

export interface DocumentModel {
  header: string
  contactLine: string
  city: string
  date: string
  code: string
  greeting: string
  recipientName: string
  recipientPosition: string
  recipientDepartment: string
  recipientInstitution: string
  attention: string
  via: string
  subject: string
  senderLine: string
  bodyParagraphs: string[]
  students: Student[]
  legalLine: string
  signatures: Signer[]
  headerStyle: 'formal' | 'memo'
  showSenderLine: boolean
  includeLegalClosing: boolean
  campus: string
  institutionTypeLabel: string
}

export function buildDocumentModel(
  draft: LetterDraft,
  settings: AppSettings,
  template: TemplateConfig,
  signers: Signer[],
): DocumentModel {
  const selected = draft.senderIds
    .map((id) => signers.find((signer) => signer.id === id))
    .filter((signer): signer is Signer => Boolean(signer))

  const institution = settings.institution
  const contact = [institution.address, institution.phone, institution.email, institution.website]
    .map((item) => item.trim())
    .filter(Boolean)
    .join(' · ')

  const students =
    draft.type === 'permiso'
      ? draft.data.students.map((student) => ({
          ...student,
          name: formatStudentName(student.name, settings.preferences.uppercaseStudentNames),
        }))
      : []

  return {
    header: institution.header || 'Recinto Santo Domingo Este',
    contactLine: settings.preferences.showContactInHeader ? contact : '',
    city: institution.city,
    date: longDate(draft.date),
    code: composeCode(draft.code),
    greeting: greetingFor(draft.recipient, template),
    recipientName: recipientLine(draft.recipient),
    recipientPosition: draft.recipient.position,
    recipientDepartment: draft.recipient.department,
    recipientInstitution: quoteInstitution(draft.recipient.institution),
    attention: draft.recipient.attention,
    via: draft.recipient.via,
    subject: draft.subject,
    senderLine: joinNatural(selected.map((signer) => signer.name)),
    bodyParagraphs: splitParagraphs(draft.body),
    students,
    legalLine:
      draft.includeLegalClosing && draft.type === 'permiso'
        ? legalDate(draft.date, institution.city, institution.province, draft.code.number.charCodeAt(0) || 0)
        : '',
    signatures: selected,
    headerStyle: draft.headerStyle,
    showSenderLine: draft.showSenderLine,
    includeLegalClosing: draft.includeLegalClosing,
    campus: institution.campus,
    institutionTypeLabel: draft.recipient.institutionType,
  }
}

export function letterPlainText(model: DocumentModel): string {
  const lines: string[] = [model.header]
  if (model.contactLine) lines.push(model.contactLine)
  lines.push('', `${model.city},`, model.date, model.code, '')
  if (model.headerStyle === 'memo') {
    lines.push(`Al      : ${model.recipientName}`)
    if (model.recipientPosition) lines.push(`          ${model.recipientPosition}`)
    if (model.recipientInstitution) lines.push(`          ${model.recipientInstitution}`)
    lines.push('          SU DESPACHO')
    if (model.attention) lines.push(`Atención: ${model.attention}`)
    if (model.via) lines.push(`Vía     : ${model.via}`)
    if (model.showSenderLine && model.senderLine) lines.push(`De      : ${model.senderLine}`)
    lines.push(`Asunto  : ${model.subject}`)
  } else {
    lines.push(model.greeting)
    if (model.recipientName) lines.push(model.recipientName)
    if (model.recipientPosition) lines.push(model.recipientPosition)
    if (model.recipientDepartment) lines.push(model.recipientDepartment)
    if (model.recipientInstitution) lines.push(model.recipientInstitution)
    lines.push('SU DESPACHO.-')
    if (model.attention) lines.push(`Atención: ${model.attention}`)
    if (model.via) lines.push(`Vía: ${model.via}`)
    if (model.showSenderLine && model.senderLine) lines.push(`De: ${model.senderLine}`)
    lines.push('', `Asunto: ${model.subject}`)
  }
  lines.push('')
  lines.push(...model.bodyParagraphs)
  if (model.students.length) {
    lines.push('', 'Relación de estudiantes:')
    model.students.forEach((student, index) => {
      lines.push(`${index + 1}. ${student.name} — ${student.matricula}`)
    })
  }
  if (model.legalLine) lines.push('', model.legalLine)
  lines.push('', 'Atentamente,', '')
  model.signatures.forEach((signer) => {
    lines.push('_________________________')
    lines.push(signer.name)
    lines.push(signer.position)
    if (signer.school) lines.push(signer.school)
    if (signer.campus) lines.push(signer.campus)
    lines.push('')
  })
  return lines.join('\n')
}
