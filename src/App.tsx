import { useEffect, useMemo, useState } from 'react'
import { Menu, ShieldCheck } from 'lucide-react'
import { useAppStore } from './store/useAppStore'
import { Sidebar } from './components/layout/Sidebar'
import { GeneratorPage } from './components/generator/GeneratorPage'
import { HistoryPage } from './components/history/HistoryPage'
import { TemplatesPage } from './components/templates/TemplatesPage'
import { SignersPage } from './components/signers/SignersPage'
import { SettingsPage } from './components/settings/SettingsPage'
import { LetterDocument } from './components/generator/LetterDocument'
import { ToastStack } from './components/ui/ToastStack'
import { buildDocumentModel } from './lib/document'

const ROUTE_TITLES = {
  generador: 'Generador de cartas',
  historial: 'Historial',
  plantillas: 'Plantillas',
  responsables: 'Responsables',
  configuracion: 'Configuración',
} as const

export default function App() {
  const route = useAppStore((state) => state.route)
  const draft = useAppStore((state) => state.draft)
  const settings = useAppStore((state) => state.settings)
  const templates = useAppStore((state) => state.templates)
  const signers = useAppStore((state) => state.signers)
  const [navOpen, setNavOpen] = useState(false)

  const printModel = useMemo(
    () => buildDocumentModel(draft, settings, templates[draft.type], signers),
    [draft, settings, templates, signers],
  )

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route])

  useEffect(() => {
    document.title = `${ROUTE_TITLES[route]} · O&M Letter Studio`
  }, [route])

  const page =
    route === 'generador' ? (
      <GeneratorPage />
    ) : route === 'historial' ? (
      <HistoryPage />
    ) : route === 'plantillas' ? (
      <TemplatesPage />
    ) : route === 'responsables' ? (
      <SignersPage />
    ) : (
      <SettingsPage />
    )

  return (
    <>
      <div id="app-shell" className="app-bg min-h-screen">
        <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />

        <div className="lg:pl-[264px]">
          <header className="sticky top-0 z-30 flex h-[57px] items-center gap-3 border-b border-white/[0.06] bg-ink/90 px-4 backdrop-blur lg:hidden">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="rounded-lg p-1.5 text-white transition-colors hover:bg-white/[0.06] hover:text-white"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-peach text-[10px] font-extrabold text-ink">
              O&M
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px] font-semibold text-white">
                {ROUTE_TITLES[route]}
              </p>
              <p className="truncate text-[9.5px] text-white">Letter Studio</p>
            </div>
            <ShieldCheck className="h-4 w-4 text-emerald-400/70" />
          </header>

          <main className={route === 'generador' ? 'lg:h-screen lg:overflow-hidden' : ''}>
            {page}
          </main>
        </div>
      </div>

      <div id="print-root">
        <LetterDocument model={printModel} />
      </div>

      <ToastStack />
    </>
  )
}
