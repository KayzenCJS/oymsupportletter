/**
 * O&M Letter Studio — secure AI proxy (optional).
 *
 * The browser never receives the provider API key. Start this server with:
 *   OPENAI_API_KEY=sk-... npm run ai-proxy
 *
 * The Vite dev server proxies /api to http://localhost:8787.
 */
import { createServer } from 'node:http'

const PORT = Number(process.env.AI_PROXY_PORT || 8787)
const API_KEY = process.env.OPENAI_API_KEY
const BASE_URL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'

const CORS = {
  'Access-Control-Allow-Origin': process.env.AI_PROXY_ORIGIN || '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

function buildPrompt(payload) {
  const { type, subject, recipient, data, observations, institution, template } = payload
  const typeLabel =
    type === 'pasantia'
      ? 'Solicitud de Pasantía'
      : 'Solicitud de Permiso / Visita Institucional'

  return `Redacte el cuerpo de una carta institucional formal de la Universidad Dominicana O&M, Recinto Santo Domingo Este.

TIPO DE SOLICITUD: ${typeLabel}
ASUNTO: ${subject}
INSTITUCIÓN REMITENTE: ${institution?.header || 'Recinto Santo Domingo Este'}
DESTINATARIO: ${JSON.stringify(recipient)}
DATOS VERIFICADOS: ${JSON.stringify(data)}
OBSERVACIONES: ${observations || 'Ninguna'}
ESTILO: ${template?.tone || 'institucional'}

REGLAS OBLIGATORIAS:
1. Use exclusivamente los datos suministrados. No invente nombres, matrículas, carreras, cantidades de horas, instituciones, cargos, fechas ni compromisos.
2. Mantenga el tono, las fórmulas de cortesía y la estructura de los formatos institucionales dominicanos.
3. No incluya encabezado, fecha, código, bloque del destinatario, asunto, listado de estudiantes, cierre legal ni firmas: solo los párrafos del cuerpo.
4. No repita información entre párrafos.
5. Adapte el género gramatical cuando el dato lo indique.
6. Si un dato opcional está vacío, omita la idea; no rellene con suposiciones.
7. Devuelva entre 3 y 5 párrafos separados por una línea en blanco. Sin numeración, sin viñetas y sin títulos.
8. Responda únicamente con el texto del cuerpo, en español.`
}

async function generate(payload) {
  if (!API_KEY) {
    const error = new Error('El proxy no tiene configurada la variable OPENAI_API_KEY.')
    error.status = 503
    throw error
  }

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: payload.model || DEFAULT_MODEL,
      temperature: 0.4,
      messages: [
        {
          role: 'system',
          content:
            'Eres un redactor institucional experto de la Universidad Dominicana O&M. Respetas estrictamente los datos y nunca inventas información.',
        },
        { role: 'user', content: buildPrompt(payload) },
      ],
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    const error = new Error(`El proveedor de IA respondió ${response.status}: ${detail.slice(0, 400)}`)
    error.status = 502
    throw error
  }

  const json = await response.json()
  const body = json?.choices?.[0]?.message?.content?.trim()
  if (!body) {
    const error = new Error('El proveedor de IA no devolvió contenido.')
    error.status = 502
    throw error
  }
  return body
}

function send(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...CORS })
  res.end(JSON.stringify(payload))
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS)
    res.end()
    return
  }

  if (req.method === 'GET' && req.url === '/api/health') {
    send(res, 200, { ok: true, configured: Boolean(API_KEY), model: DEFAULT_MODEL })
    return
  }

  if (req.method !== 'POST' || req.url !== '/api/ai/generate') {
    send(res, 404, { error: 'Ruta no encontrada.' })
    return
  }

  let raw = ''
  req.on('data', (chunk) => {
    raw += chunk
    if (raw.length > 1_000_000) req.destroy()
  })
  req.on('end', async () => {
    try {
      const payload = JSON.parse(raw || '{}')
      const body = await generate(payload)
      send(res, 200, { body })
    } catch (error) {
      send(res, error.status || 500, { error: error.message || 'Error interno del proxy.' })
    }
  })
})

server.listen(PORT, () => {
  console.log(`O&M Letter Studio AI proxy listening on http://localhost:${PORT}`)
  console.log(`Provider configured: ${API_KEY ? 'yes' : 'no (set OPENAI_API_KEY)'}`)
})
