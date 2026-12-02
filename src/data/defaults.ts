import type {
  AppSettings,
  InternshipDraft,
  LetterDraft,
  LetterTypeId,
  SignatureSet,
  Signer,
  TemplateConfig,
  VisitDraft,
} from '../types'
import { todayISO } from '../lib/dates'
import { generateBody } from '../lib/generation'
import { makeCodeSegments } from '../lib/numbering'

export function uid(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export const DEFAULT_SIGNERS: Signer[] = [
  {
    id: 'signer-sandra',
    name: 'Sandra Santana Vidal, MA.',
    position: 'Coordinadora de Psicología',
    school: 'Psicología',
    campus: 'Recinto Santo Domingo Este',
  },
  {
    id: 'signer-frank',
    name: 'Frank Fernando Reyes, MA.',
    position: 'Coordinador de Ing. Sistemas y Computación',
    school: 'Ingeniería en Sistemas',
    campus: 'Recinto Santo Domingo Este',
  },
  {
    id: 'signer-zunarim',
    name: 'Zunárim Zarzuela Féliz, MA.',
    position: 'Coordinadora de Turismo',
    school: 'Turismo',
    campus: 'Recinto Santo Domingo Este',
  },
  {
    id: 'signer-leandro',
    name: 'Leandro R. Abreu Peña, MA.',
    position: 'Coordinador General',
    school: 'Coordinación General',
    campus: 'Recinto Santo Domingo Este',
  },
]

export const DEFAULT_SIGNATURE_SETS: SignatureSet[] = [
  { id: 'set-psicologia', name: 'Psicología', signerIds: ['signer-sandra', 'signer-leandro'] },
  { id: 'set-sistemas', name: 'Ingeniería en Sistemas', signerIds: ['signer-frank', 'signer-leandro'] },
  { id: 'set-turismo', name: 'Turismo', signerIds: ['signer-zunarim', 'signer-leandro'] },
]

export const DEFAULT_TEMPLATES: Record<LetterTypeId, TemplateConfig> = {
  pasantia: {
    type: 'pasantia',
    name: 'Solicitud de Pasantía',
    description:
      'Presenta a un estudiante ante empresas, hospitales, centros educativos e instituciones para realizar su pasantía.',
    subject: 'Solicitud Pasantía.',
    greeting: 'auto',
    headerStyle: 'formal',
    showSenderLine: false,
    includeLegalClosing: false,
    enabled: true,
    tone: 'institucional',
    updatedAt: todayISO(),
  },
  permiso: {
    type: 'permiso',
    name: 'Solicitud de Permiso / Visita Institucional',
    description:
      'Solicita autorización para visitas institucionales, investigaciones, estudios de caso y actividades académicas.',
    subject: 'Solicitud de Permiso.',
    greeting: 'auto',
    headerStyle: 'formal',
    showSenderLine: true,
    includeLegalClosing: true,
    enabled: true,
    tone: 'institucional',
    updatedAt: todayISO(),
  },
}

export const DEFAULT_SETTINGS: AppSettings = {
  institution: {
    header: 'Recinto Santo Domingo Este',
    campus: 'Recinto Santo Domingo Este',
    city: 'Santo Domingo Este',
    province: 'Santo Domingo',
    country: 'República Dominicana',
    address: '',
    phone: '',
    email: '',
    website: '',
  },
  numbering: {
    orgPrefix: 'O&M',
    campusCode: 'SDE',
    defaults: {
      pasantia: { department: 'EP', type: 'EP' },
      permiso: { department: 'ES', type: 'ES' },
    },
    counters: {
      'SDE-EP-EP': 170,
      'SDE-ES-ES': 117,
    },
    padding: 0,
    auto: true,
  },
  preferences: {
    uppercaseStudentNames: true,
    showContactInHeader: false,
    autoSaveDraft: true,
  },
  ai: {
    enabled: false,
    endpoint: '/api/ai/generate',
    model: '',
  },
}

export function createDraft(
  type: LetterTypeId,
  settings: AppSettings = DEFAULT_SETTINGS,
  history: LetterDraft[] = [],
  templates: Record<LetterTypeId, TemplateConfig> = DEFAULT_TEMPLATES,
): LetterDraft {
  const template = templates[type]
  const code = makeCodeSegments(type, settings, history)
  const signers =
    type === 'pasantia'
      ? ['signer-sandra', 'signer-leandro']
      : ['signer-frank', 'signer-leandro']
  const school = type === 'pasantia' ? 'Psicología' : 'Ingeniería en Sistemas'
  const base = {
    id: uid('letter'),
    date: todayISO(),
    code,
    codeAuto: settings.numbering.auto,
    recipient: {
      treatment: type === 'pasantia' ? 'Licda.' : 'Ing.',
      name: '',
      position: '',
      institution: '',
      department: '',
      attention: '',
      via: '',
      institutionType: type === 'pasantia' ? ('Centro Educativo' as const) : ('Empresa' as const),
      greeting: 'auto' as const,
    },
    senderIds: signers,
    senderDepartment: school,
    subject: template.subject,
    body: '',
    generatedBody: '',
    bodyEdited: false,
    observations: '',
    status: 'borrador' as const,
    headerStyle: template.headerStyle,
    showSenderLine: template.showSenderLine,
    includeLegalClosing: template.includeLegalClosing,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  const draft: LetterDraft =
    type === 'pasantia'
      ? {
          ...base,
          type: 'pasantia',
          data: {
            studentName: '',
            matricula: '',
            career: '',
            trimester: '',
            gender: 'F',
            hours: '',
            months: '',
            period: '',
            evaluationRequired: true,
            notifyDates: true,
            school,
          },
        }
      : {
          ...base,
          type: 'permiso',
          data: {
            career: '',
            modality: 'Monográfico',
            purpose: '',
            motive: '',
            activityDescription: '',
            students: [{ id: uid('student'), name: '', matricula: '', gender: 'F' }],
            school,
          },
        }

  const generated = generateBody({ draft, template, settings, seed: 0 })
  draft.generatedBody = generated.body
  draft.body = generated.body
  return draft
}

export function exampleDraft(
  type: LetterTypeId,
  settings: AppSettings = DEFAULT_SETTINGS,
  history: LetterDraft[] = [],
  templates: Record<LetterTypeId, TemplateConfig> = DEFAULT_TEMPLATES,
): LetterDraft {
  const draft = createDraft(type, settings, history, templates)
  draft.recipient = {
    ...draft.recipient,
    treatment: type === 'pasantia' ? 'Licda.' : 'Ing.',
    name: type === 'pasantia' ? 'Wendy Ramírez' : 'Juan Paredes',
    position: type === 'pasantia' ? 'Directora' : 'Gerente de Proyectos y Operaciones',
    institution:
      type === 'pasantia' ? 'CENTRO DE EDUCACION ESPECIAL SAN LORENZO' : 'MIART GROUP SRL',
    department: type === 'pasantia' ? 'Dirección' : 'Operaciones',
    attention: '',
    via: '',
    institutionType: type === 'pasantia' ? 'Centro Educativo' : 'Empresa',
    greeting: 'auto',
  }

  if (draft.type === 'pasantia') {
    draft.data = {
      ...draft.data,
      studentName: 'Nayely Cordero Severino',
      matricula: '23-EPSS-6-128',
      career: 'Licenciatura en Psicología Escolar',
      trimester: '12vo.',
      gender: 'F',
      hours: '120',
      months: '',
      period: 'el presente cuatrimestre',
      evaluationRequired: true,
      notifyDates: true,
      school: 'Psicología',
    }
  } else {
    const visitDraft = draft as VisitDraft
    visitDraft.data = {
      ...visitDraft.data,
      career: 'Sistemas y Computación',
      modality: 'Monográfico',
      purpose: 'realizar un trabajo de investigación de Monográfico',
      motive: 'la elaboración del trabajo final de grado',
      activityDescription:
        'entrevistas al personal, observación de procesos y levantamiento de información',
      students: [
        { id: uid('student'), name: 'Stephanie Martínez', matricula: '22-SISN-027', gender: 'F' },
        { id: uid('student'), name: 'Michelle Mateo', matricula: '20-EISN-6-008', gender: 'F' },
        { id: uid('student'), name: 'Ramos Tejeda Morillo', matricula: '22-SISM-6-036', gender: 'M' },
      ],
      school: 'Ingeniería en Sistemas',
    }
  }

  const generated = generateBody({ draft, template: templates[type], settings, seed: 1 })
  draft.generatedBody = generated.body
  draft.body = generated.body
  draft.bodyEdited = false
  draft.observations = ''
  return draft
}
