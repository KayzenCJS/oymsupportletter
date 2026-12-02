import type { BodyGenerationResult, GenerationContext } from '../../types'
import { internshipParagraphs } from './internship'
import { visitParagraphs } from './visit'

export function splitParagraphs(body: string): string[] {
  return body
    .split(/\n\s*\n/g)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
}

export function generateBody(ctx: GenerationContext): BodyGenerationResult {
  const paragraphs =
    ctx.draft.type === 'pasantia' ? internshipParagraphs(ctx) : visitParagraphs(ctx)
  const clean = paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean)
  return {
    paragraphs: clean,
    body: clean.join('\n\n'),
  }
}

export interface AIGenerationResponse {
  body?: string
  error?: string
}

/**
 * Optional AI provider. The API key never lives in the browser: the request is
 * sent to a secure backend proxy (see server/ai-proxy.mjs), which holds the key.
 */
export async function generateBodyWithAI(ctx: GenerationContext): Promise<BodyGenerationResult> {
  const { draft, template, settings } = ctx
  if (!settings.ai.endpoint.trim()) {
    throw new Error('Configure el endpoint del servicio de IA en Configuración.')
  }
  const response = await fetch(settings.ai.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: draft.type,
      subject: draft.subject,
      template,
      institution: settings.institution,
      recipient: draft.recipient,
      data: draft.data,
      observations: draft.observations,
      instructions:
        'Redacte únicamente el cuerpo formal de la carta institucional en español. Use exclusivamente los datos suministrados; no invente nombres, matrículas, carreras, horas, instituciones, cargos ni compromisos. Devuelva párrafos separados por una línea en blanco, sin encabezado, sin firma y sin listado de estudiantes.',
    }),
  })
  if (!response.ok) {
    throw new Error(`El servicio de IA respondió con estado ${response.status}.`)
  }
  const payload = (await response.json()) as AIGenerationResponse
  if (!payload.body?.trim()) {
    throw new Error(payload.error || 'El servicio de IA no devolvió contenido.')
  }
  return {
    body: payload.body.trim(),
    paragraphs: splitParagraphs(payload.body),
  }
}
