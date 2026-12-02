import type { GenerationContext } from '../../types'
import {
  ensurePeriod,
  formatCareer,
  institutionPhraseForVisit,
  pickVariant,
  stripPeriod,
} from '../format'

export function visitParagraphs(ctx: GenerationContext): string[] {
  const { draft, settings, seed } = ctx
  if (draft.type !== 'permiso') return []
  const data = draft.data
  const recipient = draft.recipient
  const campus = settings.institution.campus || 'Recinto Santo Domingo Este'
  const institution = institutionPhraseForVisit(recipient.institutionType)

  const career = formatCareer(data.career) || '________________'
  const modality = stripPeriod(data.modality)
  const purposeRaw = stripPeriod(data.purpose)
  const purposePhrase = /^(realizar|efectuar|llevar a cabo)\b/i.test(purposeRaw)
    ? purposeRaw
    : purposeRaw
      ? `realizar ${purposeRaw}`
      : 'realizar la actividad académica correspondiente'

  const modalityPart = modality ? `, de ${modality} de nuestro ${campus}` : `, de nuestro ${campus}`

  const opener = pickVariant(
    [
      `Cortésmente, le enviamos la relación de estudiantes de la carrera de ${career}${modalityPart}, quienes están interesados en realizar una visita a ${institution} para ${purposePhrase}. Por lo que solicitamos su colaboración para tales fines.`,
      `Reciba un cordial saludo. Por medio de la presente, le enviamos la relación de estudiantes de la carrera de ${career}${modalityPart}, quienes tienen interés en realizar una visita a ${institution} con el propósito de ${purposePhrase}. En tal sentido, solicitamos su valiosa colaboración.`,
      `Cortésmente, nos dirigimos a usted para presentarle la relación de estudiantes de la carrera de ${career}${modalityPart}, interesados en realizar una visita a ${institution}. Dicha actividad tiene como propósito ${purposePhrase}. Por lo que solicitamos su colaboración para tales fines.`,
    ],
    seed,
    'visit-opener',
  )

  const detailParts: string[] = []
  const motive = stripPeriod(data.motive)
  if (motive) {
    detailParts.push(
      pickVariant(
        [
          `El motivo de la presente solicitud es ${motive}.`,
          `La presente solicitud tiene como motivo ${motive}.`,
          `Dicha visita responde a ${motive}.`,
        ],
        seed,
        'visit-motive',
      ),
    )
  }
  const description = stripPeriod(data.activityDescription)
  if (description) {
    detailParts.push(
      pickVariant(
        [
          `La actividad consistirá en ${description}.`,
          `Durante la visita se contempla lo siguiente: ${description}.`,
          `Como parte de la actividad académica, se prevé ${description}.`,
        ],
        seed,
        'visit-description',
      ),
    )
  }

  const closing = pickVariant(
    [
      `Agradeciendo de antemano su atención y colaboración, quedamos a la espera de una respuesta favorable.`,
      `Sin otro particular, agradecemos su atención y quedamos a su disposición para ampliar cualquier información que estime conveniente.`,
      `Agradecemos de antemano la colaboración de esa institución para la realización de esta actividad académica.`,
    ],
    seed,
    'visit-closing',
  )

  const observations = draft.observations.trim()
    ? `Observaciones: ${ensurePeriod(draft.observations)}`
    : ''

  return [opener, detailParts.join(' '), observations, closing].filter(Boolean)
}
