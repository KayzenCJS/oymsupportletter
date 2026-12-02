import type { GenerationContext } from '../../types'
import {
  ensurePeriod,
  formatCareer,
  formatHours,
  formatMonths,
  formatStudentName,
  formatTrimester,
  genderWords,
  institutionPhrase,
  pickVariant,
  stripPeriod,
} from '../format'

function schoolReference(school: string): { withUniversity: string; short: string } {
  const clean = school.trim()
  if (!clean) {
    return { withUniversity: 'nuestra Escuela', short: 'nuestra Escuela' }
  }
  if (/^(escuela|departamento|facultad|coordinación|coordinacion)/i.test(clean)) {
    return { withUniversity: `la ${clean} de nuestra Universidad`, short: `la ${clean}` }
  }
  return { withUniversity: `la Escuela de ${clean} de nuestra Universidad`, short: `la Escuela de ${clean}` }
}

export function internshipParagraphs(ctx: GenerationContext): string[] {
  const { draft, settings, seed } = ctx
  if (draft.type !== 'pasantia') return []
  const data = draft.data
  const recipient = draft.recipient
  const words = genderWords(data.gender)

  const name = formatStudentName(data.studentName, settings.preferences.uppercaseStudentNames) || '________________'
  const matricula = data.matricula.trim() || '____________'
  const career = formatCareer(data.career) || '________________'
  const trimester = formatTrimester(data.trimester) || '____'
  const institution = institutionPhrase(recipient.institutionType)
  const hours = formatHours(data.hours)
  const months = formatMonths(data.months)
  const period = stripPeriod(data.period)
  const school = schoolReference(data.school)

  const opener = pickVariant(
    [
      `Cortésmente, le presentamos a ${words.student}: ${name}, Matrícula No. ${matricula}, Estudiante de ${career}, del ${trimester} de nuestra Institución, quien tiene interés en ser ${words.taken} en cuenta para realizar Pasantía en ${institution}.`,
      `Por medio de la presente, nos permitimos presentar a ${words.student}: ${name}, Matrícula No. ${matricula}, Estudiante de ${career}, del ${trimester} de nuestra Institución, ${words.interested} en realizar su Pasantía en ${institution}.`,
      `Reciba un cordial saludo. Cortésmente, le presentamos a ${words.student}: ${name}, Matrícula No. ${matricula}, Estudiante de ${career}, del ${trimester} de nuestra Institución, quien desea ser ${words.taken} en cuenta para realizar Pasantía en ${institution}.`,
    ],
    seed,
    'internship-opener',
  )

  const durationValue = months && hours ? `${months} (${hours})` : months || hours
  let duration = ''
  if (durationValue) {
    duration = pickVariant(
      [
        `Le informamos que este proceso de pasantía tendrá una duración de ${durationValue}.`,
        `Dicha pasantía comprenderá un total de ${durationValue}.`,
        `Este proceso de pasantía se extenderá por ${durationValue}.`,
      ],
      seed,
      'internship-duration',
    )
    if (period) {
      duration += ` ${pickVariant(
        [
          `El mismo se realizará durante ${period}.`,
          `La pasantía está prevista para el período ${period}.`,
          `Su desarrollo está previsto para ${period}.`,
        ],
        seed,
        'internship-period',
      )}`
    }
  } else if (period) {
    duration = pickVariant(
      [
        `Le informamos que este proceso de pasantía se realizará durante ${period}.`,
        `La pasantía tendrá lugar durante ${period}.`,
      ],
      seed,
      'internship-period-only',
    )
  }

  let followUp = ''
  if (data.notifyDates && data.evaluationRequired) {
    followUp = pickVariant(
      [
        `Al concluir el tiempo reglamentario, le solicitamos la emisión de una comunicación donde se especifique la fecha de inicio y conclusión ${words.delPasante}, destacando la valoración de las funciones desempeñadas, para lo cual enviaremos la evaluación correspondiente.`,
        `Al finalizar la pasantía, le agradeceremos emitir una comunicación con las fechas de inicio y conclusión ${words.delPasante}, así como la valoración de las funciones desempeñadas. Para tales fines, remitiremos el formulario de evaluación correspondiente.`,
      ],
      seed,
      'internship-follow-both',
    )
  } else if (data.notifyDates) {
    followUp = pickVariant(
      [
        `Al concluir el tiempo reglamentario, le solicitamos la emisión de una comunicación donde se especifique la fecha de inicio y conclusión ${words.delPasante}.`,
        `Al finalizar el proceso, le agradeceremos indicar las fechas de inicio y conclusión de la pasantía.`,
      ],
      seed,
      'internship-follow-dates',
    )
  } else if (data.evaluationRequired) {
    followUp = pickVariant(
      [
        `Asimismo, le solicitamos la evaluación de las funciones desempeñadas por ${words.pasante}, para lo cual enviaremos el formulario correspondiente.`,
        `También le agradeceremos completar la evaluación de las funciones desempeñadas por ${words.pasante}; el formulario correspondiente será remitido por ${school.short}.`,
      ],
      seed,
      'internship-follow-eval',
    )
  }

  const closing = pickVariant(
    [
      `Agradeciendo su atención, aprovechamos la ocasión para poner ${school.withUniversity} a su disposición.`,
      `Igualmente, ponemos a su disposición ${school.withUniversity} para cualquier requerimiento que pudiera surgir, agradeciéndole de antemano su colaboración.`,
      `Sin otro particular, agradecemos su atención y ponemos a su disposición ${school.withUniversity}.`,
    ],
    seed,
    'internship-closing',
  )

  const observations = data.school && draft.observations.trim()
    ? `Observaciones: ${ensurePeriod(draft.observations)}`
    : draft.observations.trim()
      ? `Observaciones: ${ensurePeriod(draft.observations)}`
      : ''

  return [opener, duration, followUp, observations, closing].filter(Boolean)
}
