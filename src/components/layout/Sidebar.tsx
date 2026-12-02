import {
  FileText,
  History,
  LayoutTemplate,
  Settings2,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { useAppStore } from '../../store/useAppStore'
import type { Route } from '../../types'

const NAV: Array<{ route: Route; label: string; description: string; icon: typeof FileText }> = [
  { route: 'generador', label: 'Generador de cartas', description: 'Crear una comunicación', icon: FileText },
  { route: 'historial', label: 'Historial', description: 'Cartas guardadas', icon: History },
  { route: 'plantillas', label: 'Plantillas', description: 'Formatos institucionales', icon: LayoutTemplate },
  { route: 'responsables', label: 'Responsables', description: 'Firmas y combinaciones', icon: Users },
  { route: 'configuracion', label: 'Configuración', description: 'Numeración y preferencias', icon: Settings2 },
]

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const route = useAppStore((state) => state.route)
  const setRoute = useAppStore((state) => state.setRoute)
  const historyCount = useAppStore((state) => state.history.length)

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/75 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col border-r border-white/[0.06] bg-[#121a2c] transition-transform duration-300 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-5 pb-5 pt-5">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-peach text-ink shadow-[0_10px_30px_-12px_rgba(249,177,122,0.9)]">
            <span className="text-[13px] font-extrabold tracking-tight">O&M</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-semibold leading-tight text-white">
              Letter Studio
            </p>
            <p className="mt-0.5 truncate text-[10px] text-white">
              Recinto Santo Domingo Este
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-5 h-px bg-white/[0.06]" />

        <nav className="flex-1 space-y-1 overflow-y-auto scroll-slim px-3 py-4">
          <p className="px-3 pb-2 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white">
            Espacio de trabajo
          </p>
          {NAV.map((item) => {
            const Icon = item.icon
            const active = route === item.route
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  setRoute(item.route)
                  onClose()
                }}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
                  active
                    ? 'bg-white/[0.065] text-white'
                    : 'text-white hover:bg-white/[0.035] hover:text-white'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-peach" />
                )}
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    active ? 'bg-peach/12 text-peach' : 'bg-slateblue/25 text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-semibold">{item.label}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-white">
                    {item.description}
                  </span>
                </span>
                {item.route === 'historial' && historyCount > 0 && (
                  <span className="rounded-full bg-slateblue/60 px-1.5 py-0.5 text-[9px] font-bold text-white/80">
                    {historyCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="px-4 pb-4">
          <div className="rounded-2xl border border-white/[0.06] bg-panel/60 p-3.5">
            <div className="flex items-center gap-2 text-emerald-300/90">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em]">Datos locales</span>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-white">
              Las cartas y configuraciones se guardan en este navegador. No se envían a servicios
              externos salvo que active la IA.
            </p>
          </div>
          <p className="mt-3 px-1 text-[9.5px] text-white">
            O&M Letter Studio · v1.0
          </p>
        </div>
      </aside>
    </>
  )
}
