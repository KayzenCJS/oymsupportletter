import type {
  Gender,
  GreetingMode,
  InstitutionType,
  Recipient,
  TemplateConfig,
} from '../types'

export function capitalize(text: string): string {
  const clean = text.trim()
  if (!clean) return ''
  return clean.charAt(0).toUpperCase() + clean.slice(1)
}

export function ensurePeriod(text: string): string {
  const clean = text.trim()
  if (!clean) return ''
  return /[.!?]$/.test(clean) ? clean : `${clean}.`
}

export function stripPeriod(text: string): string {
  return text.trim().replace(/[.!?]+$/, '')
}

export function formatStudentName(name: string, uppercase: boolean): string {
  const clean = name.trim().replace(/\s+/g, ' ')
  return uppercase ? clean.toLocaleUpperCase('es-DO') : clean
}

export function formatCareer(career: string): string {
  return career.trim().toLocaleUpperCase('es-DO')
}

export function formatHours(hours: string): string {
  const clean = hours.trim()
  if (!clean) return ''
  if (/hora/i.test(clean)) return clean
  return `${clean} horas`
}

export function formatMonths(months: string): string {
  const clean = months.trim()
  if (!clean) return ''
  if (/mes/i.test(clean)) return clean
  return `${clean} ${clean === '1' ? 'mes' : 'meses'}`
}

export function formatTrimester(trimester: string): string {
  const clean = trimester.trim()
  if (!clean) return ''
  if (/cuatrimestre/i.test(clean)) return clean
  return `${clean} Cuatrimestre`
}

export function genderWords(gender: Gender) {
  return gender === 'F'
    ? {
        article: 'la',
        interested: 'interesada',
        taken: 'tomada',
        enrolled: 'inscrita',
        student: 'la Joven',
        pasante: 'la pasante',
        delPasante: 'de la pasante',
      }
    : {
        article: 'el',
        interested: 'interesado',
        taken: 'tomado',
        enrolled: 'inscrito',
        student: 'el Joven',
        pasante: 'el pasante',
        delPasante: 'del pasante',
      }
}

export function institutionPhrase(type: InstitutionType): string {
  const map: Record<InstitutionType, string> = {
    Empresa: 'esa Empresa',
    Institución: 'esa Institución',
    Hospital: 'ese Hospital',
    'Centro Educativo': 'ese centro educativo',
    'Centro de Salud': 'ese Centro de Salud',
    Universidad: 'esa Universidad',
    Entidad: 'esa Entidad',
    Organización: 'esa Organización',
    Otro: 'esa institución',
  }
  return map[type] ?? 'esa institución'
}

export function institutionPhraseForVisit(type: InstitutionType): string {
  const map: Record<InstitutionType, string> = {
    Empresa: 'esa Empresa',
    Institución: 'esa Institución',
    Hospital: 'ese Hospital',
    'Centro Educativo': 'ese centro educativo',
    'Centro de Salud': 'ese Centro de Salud',
    Universidad: 'esa Universidad',
    Entidad: 'esa Entidad',
    Organización: 'esa Organización',
    Otro: 'esa institución',
  }
  return map[type] ?? 'esa institución'
}

export function quoteInstitution(name: string): string {
  const clean = name.trim()
  if (!clean) return ''
  if (/^[“"'].*[”"']$/.test(clean)) return clean
  return `“${clean}”`
}

export function greetingFor(recipient: Recipient, template: TemplateConfig): string {
  const mode: GreetingMode = recipient.greeting === 'auto' ? template.greeting : recipient.greeting
  if (mode === 'senora') return 'Señora:'
  if (mode === 'senor') return 'Señor:'
  if (mode === 'senores') return 'Señores:'
  if (mode === 'distinguido') return 'Distinguido señor:'
  if (mode === 'distinguida') return 'Distinguida señora:'

  const treatment = recipient.treatment.toLocaleLowerCase('es')
  if (/licda|dra\.?|sra\.?|señora|doctora/.test(treatment)) return 'Señora:'
  if (/lic\.|ing\.|dr\.|sr\.|señor|arquitecto/.test(treatment)) return 'Señor:'
  if (!recipient.name.trim()) return 'Señores:'
  return 'Señor:'
}

export function recipientLine(recipient: Recipient): string {
  return [recipient.treatment, recipient.name].filter(Boolean).join(' ').trim()
}

export function hashString(input: string): number {
  let hash = 2166136261
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

export function pickVariant<T>(variants: T[], seed: number, salt: string): T {
  if (variants.length === 1) return variants[0]
  return variants[hashString(`${seed}:${salt}`) % variants.length]
}

export function joinNatural(parts: string[]): string {
  const clean = parts.filter(Boolean)
  if (clean.length <= 1) return clean[0] ?? ''
  if (clean.length === 2) return `${clean[0]} y ${clean[1]}`
  return `${clean.slice(0, -1).join(', ')} y ${clean[clean.length - 1]}`
}

export function initials(name: string): string {
  return name
    .replace(/,.*$/, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function normalizePurpose(purpose: string): string {
  const clean = stripPeriod(purpose)
  if (!clean) return ''
  if (/^(realizar|efectuar|llevar a cabo)\b/i.test(clean)) return clean
  return clean
}

export function normalizeSentence(text: string): string {
  return capitalize(stripPeriod(text))
}
