export const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

const DAY_WORDS = [
  'cero',
  'uno',
  'dos',
  'tres',
  'cuatro',
  'cinco',
  'seis',
  'siete',
  'ocho',
  'nueve',
  'diez',
  'once',
  'doce',
  'trece',
  'catorce',
  'quince',
  'dieciséis',
  'diecisiete',
  'dieciocho',
  'diecinueve',
  'veinte',
  'veintiuno',
  'veintidós',
  'veintitrés',
  'veinticuatro',
  'veinticinco',
  'veintiséis',
  'veintisiete',
  'veintiocho',
  'veintinueve',
  'treinta',
  'treinta y uno',
]

const YEAR_WORDS: Record<number, string> = {
  0: 'Dos Mil',
  1: 'Dos Mil Uno',
  2: 'Dos Mil Dos',
  3: 'Dos Mil Tres',
  4: 'Dos Mil Cuatro',
  5: 'Dos Mil Cinco',
  6: 'Dos Mil Seis',
  7: 'Dos Mil Siete',
  8: 'Dos Mil Ocho',
  9: 'Dos Mil Nueve',
  10: 'Dos Mil Diez',
  11: 'Dos Mil Once',
  12: 'Dos Mil Doce',
  13: 'Dos Mil Trece',
  14: 'Dos Mil Catorce',
  15: 'Dos Mil Quince',
  16: 'Dos Mil Dieciséis',
  17: 'Dos Mil Diecisiete',
  18: 'Dos Mil Dieciocho',
  19: 'Dos Mil Diecinueve',
  20: 'Dos Mil Veinte',
  21: 'Dos Mil Veintiuno',
  22: 'Dos Mil Veintidós',
  23: 'Dos Mil Veintitrés',
  24: 'Dos Mil Veinticuatro',
  25: 'Dos Mil Veinticinco',
  26: 'Dos Mil Veintiséis',
  27: 'Dos Mil Veintisiete',
  28: 'Dos Mil Veintiocho',
  29: 'Dos Mil Veintinueve',
  30: 'Dos Mil Treinta',
  31: 'Dos Mil Treinta y Uno',
  32: 'Dos Mil Treinta y Dos',
  33: 'Dos Mil Treinta y Tres',
  34: 'Dos Mil Treinta y Cuatro',
  35: 'Dos Mil Treinta y Cinco',
  36: 'Dos Mil Treinta y Seis',
  37: 'Dos Mil Treinta y Siete',
  38: 'Dos Mil Treinta y Ocho',
  39: 'Dos Mil Treinta y Nueve',
  40: 'Dos Mil Cuarenta',
  41: 'Dos Mil Cuarenta y Uno',
  42: 'Dos Mil Cuarenta y Dos',
  43: 'Dos Mil Cuarenta y Tres',
  44: 'Dos Mil Cuarenta y Cuatro',
  45: 'Dos Mil Cuarenta y Cinco',
  46: 'Dos Mil Cuarenta y Seis',
  47: 'Dos Mil Cuarenta y Siete',
  48: 'Dos Mil Cuarenta y Ocho',
  49: 'Dos Mil Cuarenta y Nueve',
  50: 'Dos Mil Cincuenta',
}

export function todayISO(): string {
  const now = new Date()
  return toISODate(now)
}

export function toISODate(date: Date): string {
  const y = date.getFullYear()
  const m = `${date.getMonth() + 1}`.padStart(2, '0')
  const d = `${date.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return new Date()
  return new Date(y, m - 1, d)
}

export function longDate(iso: string): string {
  const date = parseISODate(iso)
  return `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`
}

export function dayWords(day: number): string {
  return DAY_WORDS[day] ?? String(day)
}

export function yearWords(year: number): string {
  if (YEAR_WORDS[year]) return YEAR_WORDS[year]
  if (year > 2000 && year < 2100) {
    const rest = year - 2000
    return `Dos Mil ${DAY_WORDS[rest] ?? rest}`
  }
  return String(year)
}

export function legalDate(iso: string, city: string, province: string, variant = 0): string {
  const date = parseISODate(iso)
  const day = date.getDate()
  const month = MONTHS[date.getMonth()]
  const year = date.getFullYear()
  const place =
    variant % 2 === 0
      ? `En el Municipio de ${city}, Provincia ${province}`
      : `En la Ciudad de ${city}, Provincia ${province}`
  const dayPart =
    day === 1
      ? `al primer (1) día del mes de ${month}`
      : `a los ${dayWords(day)} (${day}) días del mes de ${month}`
  return `La misma se expide a solicitud de la parte interesada, para los fines de lugar. ${place}, ${dayPart} del Año ${yearWords(year)} (${year}).`
}

export function formatDateInput(iso: string): string {
  return iso
}
