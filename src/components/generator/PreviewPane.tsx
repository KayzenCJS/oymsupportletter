import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CheckCircle2,
  Copy,
  Eye,
  FileDown,
  FileText,
  Maximize2,
  Printer,
  Save,
  ShieldCheck,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import { buildDocumentModel, letterPlainText } from '../../lib/document'
import { validateDraft } from '../../lib/validation'
import { copyText, exportPdf, safeFilename } from '../../lib/export/pdf'
import { exportDocx } from '../../lib/export/docx'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { LetterDocument } from './LetterDocument'

const A4_WIDTH_PX = (210 / 25.4) * 96
const A4_HEIGHT_PX = (297 / 25.4) * 96

export function PreviewPane({ onInvalid }: { onInvalid: () => void }) {
  const draft = useAppStore((state) => state.draft)
  const settings = useAppStore((state) => state.settings)
  const templates = useAppStore((state) => state.templates)
  const signers = useAppStore((state) => state.signers)
  const saveLetter = useAppStore((state) => state.saveLetter)
  const clearDraft = useAppStore((state) => state.clearDraft)
  const showToast = useAppStore((state) => state.showToast)

  const model = useMemo(
    () => buildDocumentModel(draft, settings, templates[draft.type], signers),
    [draft, settings, templates, signers],
  )
  const issues = useMemo(() => validateDraft(draft), [draft])

  const containerRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const [fitScale, setFitScale] = useState(0.7)
  const [zoom, setZoom] = useState<'fit' | number>('fit')
  const [sheetHeight, setSheetHeight] = useState(A4_HEIGHT_PX)
  const [pdfLoading, setPdfLoading] = useState(false)
  const [docxLoading, setDocxLoading] = useState(false)
  const [clearOpen, setClearOpen] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const update = () => {
      const width = container.clientWidth - (window.innerWidth < 640 ? 32 : 64)
      setFitScale(Math.min(1, Math.max(0.32, width / A4_WIDTH_PX)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const sheet = sheetRef.current
    if (!sheet) return
    const update = () => setSheetHeight(sheet.offsetHeight)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(sheet)
    return () => observer.disconnect()
  }, [])

  const effectiveScale = zoom === 'fit' ? fitScale : zoom
  const pages = Math.max(1, Math.ceil((sheetHeight - 2) / A4_HEIGHT_PX))
  const typeLabel = draft.type === 'pasantia' ? 'Pasantia' : 'Permiso'
  const target =
    draft.recipient.institution || draft.recipient.name || 'Carta institucional'
  const filenameBase = safeFilename(`${model.code} - ${typeLabel} - ${target}`)

  const ensureValid = () => {
    if (issues.length) {
      onInvalid()
      showToast(
        `Faltan ${issues.length} dato${issues.length === 1 ? '' : 's'} obligatorio${issues.length === 1 ? '' : 's'}. Complete el formulario antes de exportar.`,
        'error',
      )
      return false
    }
    return true
  }

  const handlePdf = async () => {
    if (!ensureValid() || !sheetRef.current) return
    setPdfLoading(true)
    try {
      await exportPdf(sheetRef.current, `${filenameBase}.pdf`)
      showToast('PDF generado en tamaño A4.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No fue posible generar el PDF.'
      showToast(message, 'error')
    } finally {
      setPdfLoading(false)
    }
  }

  const handleDocx = async () => {
    if (!ensureValid()) return
    setDocxLoading(true)
    try {
      await exportDocx(model, `${filenameBase}.docx`)
      showToast('Documento Word generado con formato A4.')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No fue posible generar el documento Word.'
      showToast(message, 'error')
    } finally {
      setDocxLoading(false)
    }
  }

  const handlePrint = () => {
    if (!ensureValid()) return
    window.print()
  }

  const handleCopy = async () => {
    try {
      await copyText(letterPlainText(model))
      showToast('Contenido de la carta copiado al portapapeles.')
    } catch {
      showToast('No fue posible copiar el contenido.', 'error')
    }
  }

  const handleSave = () => {
    if (!ensureValid()) return
    saveLetter('guardada')
  }

  const zoomBy = (delta: number) => {
    const next = Math.min(1.4, Math.max(0.3, effectiveScale + delta))
    setZoom(Math.round(next * 100) / 100)
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#151d30]/95 px-4 py-3 backdrop-blur lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-peach/10 text-peach">
              <Eye className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-[14px] font-semibold text-white">Vista previa</h2>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  En vivo
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10.5px] text-white">
                A4 · {pages} página{pages === 1 ? '' : 's'} · <span className="font-mono">{model.code}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-white/[0.07] bg-ink/40 p-1">
            <button
              type="button"
              onClick={() => zoomBy(-0.1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Reducir zoom"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="w-11 text-center text-[10.5px] font-semibold tabular-nums text-white">
              {Math.round(effectiveScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomBy(0.1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Aumentar zoom"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom('fit')}
              className={`ml-0.5 flex h-7 items-center gap-1 rounded-lg px-2 text-[10px] font-semibold transition-colors ${
                zoom === 'fit' ? 'bg-slateblue text-white' : 'text-white hover:text-white'
              }`}
              title="Ajustar a la pantalla"
            >
              <Maximize2 className="h-3 w-3" />
              Ajustar
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            icon={<FileDown className="h-3.5 w-3.5" />}
            onClick={handlePdf}
            loading={pdfLoading}
          >
            PDF
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<FileText className="h-3.5 w-3.5" />}
            onClick={handleDocx}
            loading={docxLoading}
          >
            Word
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<Printer className="h-3.5 w-3.5" />}
            onClick={handlePrint}
          >
            Imprimir
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Copy className="h-3.5 w-3.5" />}
            onClick={handleCopy}
            title="Copiar el contenido como texto"
          >
            Copiar
          </Button>

          <div className="ml-auto flex items-center gap-1.5">
            {issues.length === 0 ? (
              <span className="hidden items-center gap-1 text-[10px] font-medium text-emerald-300/90 sm:inline-flex">
                <CheckCircle2 className="h-3 w-3" />
                Listo
              </span>
            ) : (
              <span className="hidden items-center gap-1 text-[10px] font-medium text-amber-200/90 sm:inline-flex">
                {issues.length} pendiente{issues.length === 1 ? '' : 's'}
              </span>
            )}
            <Button
              variant="secondary"
              size="sm"
              icon={<Save className="h-3.5 w-3.5" />}
              onClick={handleSave}
            >
              Guardar
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setClearOpen(true)}
              title="Limpiar formulario"
              className="!px-2.5"
            />
          </div>
        </div>
      </div>

      <div
        ref={containerRef}
        className="preview-canvas scroll-slim min-h-0 flex-1 overflow-auto p-4 sm:p-6 lg:p-8"
      >
        <div
          className="mx-auto transition-[width,height] duration-200"
          style={{
            width: A4_WIDTH_PX * effectiveScale,
            height: sheetHeight * effectiveScale,
          }}
        >
          <div
            style={{
              width: A4_WIDTH_PX,
              transform: `scale(${effectiveScale})`,
              transformOrigin: 'top left',
            }}
          >
            <div
              ref={sheetRef}
              style={{ width: '210mm' }}
              className="shadow-sheet ring-1 ring-black/20"
            >
              <LetterDocument id="letter-sheet" model={model} />
            </div>
          </div>
        </div>

        <div className="mx-auto mt-4 flex max-w-[210mm] items-start justify-center gap-2 px-2 text-center">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400/70" />
          <p className="text-[10px] leading-relaxed text-white">
            El documento se genera en A4 con la misma distribución de la vista previa. Los datos
            permanecen en este navegador.
          </p>
        </div>
      </div>

      <Modal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="Limpiar formulario"
        description="Se vaciarán los datos de la carta actual. Los responsables, plantillas, configuración e historial se conservarán."
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClearOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                clearDraft()
                setClearOpen(false)
                showToast('Formulario limpio. Se asignó un nuevo código.', 'info')
              }}
            >
              Limpiar
            </Button>
          </>
        }
      />
    </div>
  )
}
