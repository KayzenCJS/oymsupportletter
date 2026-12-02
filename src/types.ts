export type LetterTypeId = 'pasantia' | 'permiso'

export type Gender = 'M' | 'F'

export type InstitutionType =
  | 'Empresa'
  | 'Institución'
  | 'Hospital'
  | 'Centro Educativo'
  | 'Centro de Salud'
  | 'Universidad'
  | 'Entidad'
  | 'Organización'
  | 'Otro'

export type GreetingMode =
  | 'auto'
  | 'senor'
  | 'senora'
  | 'senores'
  | 'distinguido'
  | 'distinguida'

export type HeaderStyle = 'formal' | 'memo'

export type LetterStatus = 'borrador' | 'guardada' | 'final'

export type Route = 'generador' | 'historial' | 'plantillas' | 'responsables' | 'configuracion'

export interface Recipient {
  treatment: string
  name: string
  position: string
  institution: string
  department: string
  attention: string
  via: string
  institutionType: InstitutionType
  greeting: GreetingMode
}

export interface Student {
  id: string
  name: string
  matricula: string
  gender: Gender
}

export interface InternshipData {
  studentName: string
  matricula: string
  career: string
  trimester: string
  gender: Gender
  hours: string
  months: string
  period: string
  evaluationRequired: boolean
  notifyDates: boolean
  school: string
}

export interface VisitData {
  career: string
  modality: string
  purpose: string
  motive: string
  activityDescription: string
  students: Student[]
  school: string
}

export type LetterData = InternshipData | VisitData

export interface CodeSegments {
  org: string
  campus: string
  department: string
  type: string
  number: string
}

export interface Signer {
  id: string
  name: string
  position: string
  school: string
  campus: string
}

export interface SignatureSet {
  id: string
  name: string
  signerIds: string[]
}

interface BaseDraft {
  id: string
  date: string
  code: CodeSegments
  codeAuto: boolean
  recipient: Recipient
  senderIds: string[]
  senderDepartment: string
  subject: string
  body: string
  generatedBody: string
  bodyEdited: boolean
  observations: string
  status: LetterStatus
  headerStyle: HeaderStyle
  showSenderLine: boolean
  includeLegalClosing: boolean
  createdAt: string
  updatedAt: string
}

export interface InternshipDraft extends BaseDraft {
  type: 'pasantia'
  data: InternshipData
}

export interface VisitDraft extends BaseDraft {
  type: 'permiso'
  data: VisitData
}

export type LetterDraft = InternshipDraft | VisitDraft

export interface TemplateConfig {
  type: LetterTypeId
  name: string
  description: string
  subject: string
  greeting: GreetingMode
  headerStyle: HeaderStyle
  showSenderLine: boolean
  includeLegalClosing: boolean
  enabled: boolean
  tone: 'institucional' | 'cercano'
  updatedAt: string
}

export interface InstitutionSettings {
  header: string
  campus: string
  city: string
  province: string
  country: string
  address: string
  phone: string
  email: string
  website: string
}

export interface NumberingSettings {
  orgPrefix: string
  campusCode: string
  defaults: Record<LetterTypeId, { department: string; type: string }>
  counters: Record<string, number>
  padding: number
  auto: boolean
}

export interface Preferences {
  uppercaseStudentNames: boolean
  showContactInHeader: boolean
  autoSaveDraft: boolean
}

export interface AISettings {
  enabled: boolean
  endpoint: string
  model: string
}

export interface AppSettings {
  institution: InstitutionSettings
  numbering: NumberingSettings
  preferences: Preferences
  ai: AISettings
}

export interface Toast {
  id: string
  message: string
  kind: 'success' | 'error' | 'info'
}

export interface ValidationIssue {
  field: string
  label: string
  section: string
}

export interface GenerationContext {
  draft: LetterDraft
  template: TemplateConfig
  settings: AppSettings
  seed: number
}

export interface BodyGenerationResult {
  body: string
  paragraphs: string[]
}
