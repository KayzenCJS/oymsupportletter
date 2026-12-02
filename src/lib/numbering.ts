import type { AppSettings, CodeSegments, LetterDraft, LetterTypeId } from '../types'
import { todayISO } from './dates'

export function composeCode(code: CodeSegments): string {
  return [code.org, code.campus, code.department, code.type, code.number]
    .map((part) => part.trim())
    .filter(Boolean)
    .join('-')
}

export function counterKey(code: CodeSegments): string {
  return [code.campus, code.department, code.type].map((part) => part.trim()).join('-')
}

export function formatNumber(value: number, padding: number): string {
  return padding > 0 ? `${value}`.padStart(padding, '0') : String(value)
}

export function codePrefix(code: CodeSegments): string {
  return [code.org, code.campus, code.department, code.type].map((part) => part.trim()).filter(Boolean).join('-')
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function nextNumber(
  settings: AppSettings,
  history: LetterDraft[],
  code: CodeSegments,
): number {
  const prefix = codePrefix(code)
  const regex = new RegExp(`^${escapeRegex(prefix)}-(\\d+)$`)
  let max = settings.numbering.counters[counterKey(code)] ?? 0
  for (const letter of history) {
    const match = composeCode(letter.code).match(regex)
    if (match) max = Math.max(max, Number(match[1]))
  }
  return max + 1
}

export function makeCodeSegments(
  type: LetterTypeId,
  settings: AppSettings,
  history: LetterDraft[],
): CodeSegments {
  const defaults = settings.numbering.defaults[type]
  const code: CodeSegments = {
    org: settings.numbering.orgPrefix,
    campus: settings.numbering.campusCode,
    department: defaults.department,
    type: defaults.type,
    number: '',
  }
  const next = nextNumber(settings, history, code)
  code.number = formatNumber(next, settings.numbering.padding)
  return code
}

export function reserveNumber(settings: AppSettings, code: CodeSegments): AppSettings {
  const value = Number(code.number)
  if (!Number.isFinite(value)) return settings
  const key = counterKey(code)
  const current = settings.numbering.counters[key] ?? 0
  if (value <= current) return settings
  return {
    ...settings,
    numbering: {
      ...settings.numbering,
      counters: {
        ...settings.numbering.counters,
        [key]: value,
      },
    },
  }
}

export function hasDuplicateCode(
  history: LetterDraft[],
  code: CodeSegments,
  excludeId?: string,
): boolean {
  const target = composeCode(code)
  return history.some(
    (letter) => letter.id !== excludeId && composeCode(letter.code) === target,
  )
}

export function freshDate(): string {
  return todayISO()
}
