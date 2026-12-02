import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

/**
 * Renders the A4 sheet at high resolution and slices it into A4 pages.
 * The sheet itself is cloned off-screen so the on-screen zoom never affects output.
 */
export async function exportPdf(element: HTMLElement, filename: string) {
  await document.fonts.ready

  const clone = element.cloneNode(true) as HTMLElement
  clone.style.transform = 'none'
  clone.style.margin = '0'
  clone.style.boxShadow = 'none'
  clone.removeAttribute('id')

  const host = document.createElement('div')
  host.style.cssText =
    'position:fixed;left:-20000px;top:0;width:210mm;background:#ffffff;z-index:-1;pointer-events:none;'
  host.appendChild(clone)
  document.body.appendChild(host)

  try {
    const canvas = await html2canvas(clone, {
      scale: 2,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      windowWidth: 1400,
    })

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true })
    const pageWidth = 210
    const pageHeight = 297
    const pageHeightPx = Math.floor(canvas.width * (pageHeight / pageWidth))
    let position = 0
    let page = 0

    while (position < canvas.height) {
      const sliceHeight = Math.min(pageHeightPx, canvas.height - position)
      const pageCanvas = document.createElement('canvas')
      pageCanvas.width = canvas.width
      pageCanvas.height = sliceHeight
      const context = pageCanvas.getContext('2d')
      if (!context) throw new Error('No se pudo preparar el lienzo del PDF.')
      context.fillStyle = '#ffffff'
      context.fillRect(0, 0, pageCanvas.width, pageCanvas.height)
      context.drawImage(
        canvas,
        0,
        position,
        canvas.width,
        sliceHeight,
        0,
        0,
        canvas.width,
        sliceHeight,
      )
      const image = pageCanvas.toDataURL('image/jpeg', 0.95)
      if (page > 0) pdf.addPage()
      pdf.addImage(image, 'JPEG', 0, 0, pageWidth, (sliceHeight / canvas.width) * pageWidth)
      position += sliceHeight
      page += 1
    }

    pdf.save(filename)
  } finally {
    host.remove()
  }
}

export async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.left = '-9999px'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  textarea.remove()
}

export function safeFilename(value: string): string {
  return value
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}
