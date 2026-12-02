import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  AISettings,
  AppSettings,
  CodeSegments,
  InstitutionSettings,
  LetterDraft,
  LetterStatus,
  LetterTypeId,
  NumberingSettings,
  Preferences,
  Recipient,
  Route,
  SignatureSet,
  Signer,
  TemplateConfig,
  Toast,
} from '../types'
import {
  DEFAULT_SETTINGS,
  DEFAULT_SIGNATURE_SETS,
  DEFAULT_SIGNERS,
  DEFAULT_TEMPLATES,
  createDraft,
  exampleDraft,
  uid,
} from '../data/defaults'
import { generateBody, generateBodyWithAI } from '../lib/generation'
import { hasDuplicateCode, makeCodeSegments, nextNumber, reserveNumber } from '../lib/numbering'
import { validateDraft } from '../lib/validation'

type DraftPatch = Partial<{
  date: string
  code: CodeSegments
  codeAuto: boolean
  recipient: Recipient
  senderIds: string[]
  senderDepartment: string
  subject: string
  status: LetterStatus
  headerStyle: LetterDraft['headerStyle']
  showSenderLine: boolean
  includeLegalClosing: boolean
  observations: string
}>

interface AppState {
  route: Route
  draft: LetterDraft
  history: LetterDraft[]
  signers: Signer[]
  signatureSets: SignatureSet[]
  templates: Record<LetterTypeId, TemplateConfig>
  settings: AppSettings
  generationSeed: number
  toasts: Toast[]
  setRoute: (route: Route) => void
  showToast: (message: string, kind?: Toast['kind']) => void
  dismissToast: (id: string) => void
  updateDraft: (patch: DraftPatch) => void
  updateRecipient: (patch: Partial<Recipient>) => void
  updateData: (patch: Record<string, unknown>) => void
  updateStudent: (id: string, patch: Partial<{ name: string; matricula: string; gender: 'M' | 'F' }>) => void
  addStudent: () => void
  removeStudent: (id: string) => void
  setType: (type: LetterTypeId) => void
  setSignerAt: (index: number, signerId: string) => void
  setSignatureMode: (two: boolean) => void
  applySignatureSet: (id: string) => void
  regenerate: () => void
  regenerateWithAI: () => Promise<void>
  setBody: (body: string) => void
  restoreBody: () => void
  appendObservations: () => void
  saveLetter: (status?: LetterStatus) => boolean
  loadLetter: (id: string) => void
  deleteLetter: (id: string) => void
  duplicateLetter: (id: string) => void
  setLetterStatus: (id: string, status: LetterStatus) => void
  clearDraft: () => void
  loadExample: () => void
  addSigner: (signer: Omit<Signer, 'id'>) => void
  updateSigner: (id: string, patch: Partial<Signer>) => void
  deleteSigner: (id: string) => void
  addSignatureSet: (name: string, signerIds: string[]) => void
  deleteSignatureSet: (id: string) => void
  updateTemplate: (type: LetterTypeId, patch: Partial<TemplateConfig>) => void
  resetTemplate: (type: LetterTypeId) => void
  updateInstitution: (patch: Partial<InstitutionSettings>) => void
  updateNumbering: (patch: Partial<NumberingSettings>) => void
  updatePreferences: (patch: Partial<Preferences>) => void
  updateAI: (patch: Partial<AISettings>) => void
  exportData: () => string
  importData: (json: string) => boolean
  clearAllData: () => void
}

function refresh(
  draft: LetterDraft,
  settings: AppSettings,
  templates: Record<LetterTypeId, TemplateConfig>,
  seed: number,
): LetterDraft {
  if (draft.bodyEdited) return draft
  const generated = generateBody({ draft, template: templates[draft.type], settings, seed })
  return { ...draft, body: generated.body, generatedBody: generated.body }
}

function touch(draft: LetterDraft): LetterDraft {
  return { ...draft, updatedAt: new Date().toISOString() }
}

const initialDraft = createDraft('pasantia', DEFAULT_SETTINGS, [], DEFAULT_TEMPLATES)

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      route: 'generador',
      draft: initialDraft,
      history: [],
      signers: DEFAULT_SIGNERS,
      signatureSets: DEFAULT_SIGNATURE_SETS,
      templates: DEFAULT_TEMPLATES,
      settings: DEFAULT_SETTINGS,
      generationSeed: 0,
      toasts: [],

      setRoute: (route) => set({ route }),

      showToast: (message, kind = 'success') => {
        const id = uid('toast')
        set((state) => ({ toasts: [...state.toasts, { id, message, kind }] }))
        window.setTimeout(() => {
          set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }))
        }, 4600)
      },

      dismissToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

      updateDraft: (patch) =>
        set((state) => {
          const next = touch({ ...state.draft, ...patch } as LetterDraft)
          return { draft: refresh(next, state.settings, state.templates, state.generationSeed) }
        }),

      updateRecipient: (patch) =>
        set((state) => {
          const next = touch({
            ...state.draft,
            recipient: { ...state.draft.recipient, ...patch },
          })
          return { draft: refresh(next, state.settings, state.templates, state.generationSeed) }
        }),

      updateData: (patch) =>
        set((state) => {
          const next = touch({
            ...state.draft,
            data: { ...state.draft.data, ...patch },
          } as LetterDraft)
          return { draft: refresh(next, state.settings, state.templates, state.generationSeed) }
        }),

      updateStudent: (id, patch) =>
        set((state) => {
          if (state.draft.type !== 'permiso') return state
          const next = touch({
            ...state.draft,
            data: {
              ...state.draft.data,
              students: state.draft.data.students.map((student) =>
                student.id === id ? { ...student, ...patch } : student,
              ),
            },
          })
          return { draft: refresh(next, state.settings, state.templates, state.generationSeed) }
        }),

      addStudent: () =>
        set((state) => {
          if (state.draft.type !== 'permiso') return state
          const next = touch({
            ...state.draft,
            data: {
              ...state.draft.data,
              students: [
                ...state.draft.data.students,
                { id: uid('student'), name: '', matricula: '', gender: 'F' as const },
              ],
            },
          })
          return { draft: refresh(next, state.settings, state.templates, state.generationSeed) }
        }),

      removeStudent: (id) =>
        set((state) => {
          if (state.draft.type !== 'permiso') return state
          const students = state.draft.data.students.filter((student) => student.id !== id)
          const next = touch({ ...state.draft, data: { ...state.draft.data, students } })
          return { draft: refresh(next, state.settings, state.templates, state.generationSeed) }
        }),

      setType: (type) =>
        set((state) => {
          if (state.draft.type === type) return state
          const fresh = createDraft(type, state.settings, state.history, state.templates)
          const next: LetterDraft = {
            ...fresh,
            recipient: state.draft.recipient,
            senderIds: state.draft.senderIds,
            senderDepartment: state.draft.senderDepartment,
            date: state.draft.date,
          }
          return {
            draft: refresh(next, state.settings, state.templates, state.generationSeed),
            generationSeed: state.generationSeed + 1,
          }
        }),

      setSignerAt: (index, signerId) =>
        set((state) => {
          const ids = [...state.draft.senderIds]
          if (index === 0) ids[0] = signerId
          else ids[1] = signerId
          const unique = ids.filter((id, i) => id && ids.indexOf(id) === i)
          return { draft: touch({ ...state.draft, senderIds: unique }) }
        }),

      setSignatureMode: (two) =>
        set((state) => {
          if (two) {
            const first = state.draft.senderIds[0] || state.signers[0]?.id || ''
            const second =
              state.draft.senderIds[1] ||
              state.signers.find((signer) => signer.id !== first)?.id ||
              ''
            return {
              draft: touch({ ...state.draft, senderIds: [first, second].filter(Boolean) }),
            }
          }
          return { draft: touch({ ...state.draft, senderIds: state.draft.senderIds.slice(0, 1) }) }
        }),

      applySignatureSet: (id) =>
        set((state) => {
          const setItem = state.signatureSets.find((item) => item.id === id)
          if (!setItem) return state
          const first = state.signers.find((signer) => signer.id === setItem.signerIds[0])
          const draft: LetterDraft = {
            ...state.draft,
            senderIds: setItem.signerIds.slice(0, 2),
            senderDepartment: first?.school || state.draft.senderDepartment,
            updatedAt: new Date().toISOString(),
          }
          if (first?.school) {
            if (draft.type === 'pasantia' && !draft.data.school) {
              draft.data = { ...draft.data, school: first.school }
            }
            if (draft.type === 'permiso' && !draft.data.school) {
              draft.data = { ...draft.data, school: first.school }
            }
          }
          return { draft }
        }),

      regenerate: () =>
        set((state) => {
          const seed = state.generationSeed + 1
          const generated = generateBody({
            draft: state.draft,
            template: state.templates[state.draft.type],
            settings: state.settings,
            seed,
          })
          return {
            generationSeed: seed,
            draft: {
              ...state.draft,
              body: generated.body,
              generatedBody: generated.body,
              bodyEdited: false,
              updatedAt: new Date().toISOString(),
            },
          }
        }),

      regenerateWithAI: async () => {
        const state = get()
        try {
          const generated = await generateBodyWithAI({
            draft: state.draft,
            template: state.templates[state.draft.type],
            settings: state.settings,
            seed: state.generationSeed,
          })
          set((current) => ({
            draft: {
              ...current.draft,
              body: generated.body,
              generatedBody: generated.body,
              bodyEdited: false,
              updatedAt: new Date().toISOString(),
            },
          }))
          get().showToast('Cuerpo regenerado con el servicio de IA.')
        } catch (error) {
          const message = error instanceof Error ? error.message : 'No fue posible generar con IA.'
          get().showToast(message, 'error')
        }
      },

      setBody: (body) =>
        set((state) => ({
          draft: { ...state.draft, body, bodyEdited: true, updatedAt: new Date().toISOString() },
        })),

      restoreBody: () =>
        set((state) => ({
          draft: {
            ...state.draft,
            body: state.draft.generatedBody,
            bodyEdited: false,
            updatedAt: new Date().toISOString(),
          },
        })),

      appendObservations: () =>
        set((state) => {
          const text = state.draft.observations.trim()
          if (!text) return state
          const paragraph = `Observaciones: ${/[.!?]$/.test(text) ? text : `${text}.`}`
          const body = state.draft.body.trim() ? `${state.draft.body.trim()}\n\n${paragraph}` : paragraph
          return {
            draft: { ...state.draft, body, bodyEdited: true, updatedAt: new Date().toISOString() },
          }
        }),

      saveLetter: (status = 'guardada') => {
        const state = get()
        let draft = state.draft

        if (status !== 'borrador') {
          const issues = validateDraft(draft)
          if (issues.length) {
            get().showToast(
              `Complete ${issues.length} dato${issues.length === 1 ? '' : 's'} obligatorio${issues.length === 1 ? '' : 's'} antes de guardar.`,
              'error',
            )
            return false
          }
        }

        if (draft.codeAuto && hasDuplicateCode(state.history, draft.code, draft.id)) {
          const number = nextNumber(state.settings, state.history, draft.code)
          draft = {
            ...draft,
            code: { ...draft.code, number: state.settings.numbering.padding > 0 ? `${number}`.padStart(state.settings.numbering.padding, '0') : String(number) },
          }
        } else if (hasDuplicateCode(state.history, draft.code, draft.id)) {
          get().showToast('El código institucional ya existe. Modifique el número correlativo.', 'error')
          return false
        }

        const now = new Date().toISOString()
        const entry: LetterDraft = { ...draft, status, updatedAt: now }
        const exists = state.history.some((letter) => letter.id === entry.id)
        const history = exists
          ? state.history.map((letter) => (letter.id === entry.id ? entry : letter))
          : [entry, ...state.history]
        const settings = reserveNumber(state.settings, entry.code)

        set({ draft: entry, history, settings })
        get().showToast(
          status === 'borrador'
            ? 'Borrador guardado en el historial.'
            : status === 'final'
              ? 'Carta marcada como final.'
              : 'Carta guardada correctamente.',
        )
        return true
      },

      loadLetter: (id) => {
        const letter = get().history.find((item) => item.id === id)
        if (!letter) return
        set({
          draft: JSON.parse(JSON.stringify(letter)) as LetterDraft,
          generationSeed: 0,
          route: 'generador',
        })
      },

      deleteLetter: (id) => {
        set((state) => ({ history: state.history.filter((letter) => letter.id !== id) }))
        get().showToast('Carta eliminada del historial.', 'info')
      },

      duplicateLetter: (id) => {
        const state = get()
        const source = state.history.find((letter) => letter.id === id)
        if (!source) return
        const code = makeCodeSegments(source.type, state.settings, state.history)
        const copy: LetterDraft = {
          ...JSON.parse(JSON.stringify(source)),
          id: uid('letter'),
          code,
          status: 'borrador',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        set({ history: [copy, ...state.history], draft: copy, route: 'generador' })
        get().showToast('Carta duplicada como nuevo borrador.')
      },

      setLetterStatus: (id, status) => {
        set((state) => ({
          history: state.history.map((letter) =>
            letter.id === id ? { ...letter, status, updatedAt: new Date().toISOString() } : letter,
          ),
          draft:
            state.draft.id === id
              ? { ...state.draft, status, updatedAt: new Date().toISOString() }
              : state.draft,
        }))
        get().showToast(status === 'final' ? 'Carta marcada como final.' : 'Estado actualizado.')
      },

      clearDraft: () =>
        set((state) => {
          const draft = createDraft(state.draft.type, state.settings, state.history, state.templates)
          return { draft, generationSeed: state.generationSeed + 1 }
        }),

      loadExample: () =>
        set((state) => {
          const draft = exampleDraft(
            state.draft.type,
            state.settings,
            state.history,
            state.templates,
          )
          return { draft, generationSeed: state.generationSeed + 1 }
        }),

      addSigner: (signer) => {
        set((state) => ({ signers: [...state.signers, { ...signer, id: uid('signer') }] }))
        get().showToast('Responsable agregado.')
      },

      updateSigner: (id, patch) =>
        set((state) => ({
          signers: state.signers.map((signer) =>
            signer.id === id ? { ...signer, ...patch } : signer,
          ),
        })),

      deleteSigner: (id) =>
        set((state) => ({
          signers: state.signers.filter((signer) => signer.id !== id),
          signatureSets: state.signatureSets
            .map((item) => ({ ...item, signerIds: item.signerIds.filter((sid) => sid !== id) }))
            .filter((item) => item.signerIds.length > 0),
          draft: {
            ...state.draft,
            senderIds: state.draft.senderIds.filter((sid) => sid !== id),
          },
        })),

      addSignatureSet: (name, signerIds) => {
        if (!name.trim() || !signerIds.length) return
        set((state) => ({
          signatureSets: [...state.signatureSets, { id: uid('set'), name: name.trim(), signerIds }],
        }))
        get().showToast('Combinación de firmas guardada.')
      },

      deleteSignatureSet: (id) =>
        set((state) => ({
          signatureSets: state.signatureSets.filter((item) => item.id !== id),
        })),

      updateTemplate: (type, patch) =>
        set((state) => {
          const template = {
            ...state.templates[type],
            ...patch,
            updatedAt: new Date().toISOString(),
          }
          const templates = { ...state.templates, [type]: template }
          let draft = state.draft
          if (draft.type === type) {
            draft = {
              ...draft,
              subject:
                patch.subject && draft.subject === state.templates[type].subject
                  ? patch.subject
                  : draft.subject,
              headerStyle: patch.headerStyle ?? draft.headerStyle,
              showSenderLine: patch.showSenderLine ?? draft.showSenderLine,
              includeLegalClosing: patch.includeLegalClosing ?? draft.includeLegalClosing,
            }
          }
          return {
            templates,
            draft: refresh(draft, state.settings, templates, state.generationSeed),
          }
        }),

      resetTemplate: (type) =>
        set((state) => {
          const templates = { ...state.templates, [type]: DEFAULT_TEMPLATES[type] }
          return { templates }
        }),

      updateInstitution: (patch) =>
        set((state) => {
          const settings = {
            ...state.settings,
            institution: { ...state.settings.institution, ...patch },
          }
          return {
            settings,
            draft: refresh(state.draft, settings, state.templates, state.generationSeed),
          }
        }),

      updateNumbering: (patch) =>
        set((state) => {
          const settings = {
            ...state.settings,
            numbering: { ...state.settings.numbering, ...patch },
          }
          let draft = state.draft
          if (patch.orgPrefix !== undefined || patch.campusCode !== undefined) {
            draft = {
              ...draft,
              code: {
                ...draft.code,
                org: patch.orgPrefix ?? draft.code.org,
                campus: patch.campusCode ?? draft.code.campus,
              },
            }
          }
          if (patch.defaults && draft.codeAuto) {
            const defaults = patch.defaults[draft.type]
            draft = {
              ...draft,
              code: { ...draft.code, department: defaults.department, type: defaults.type },
            }
          }
          if (patch.auto !== undefined) {
            draft = { ...draft, codeAuto: patch.auto }
          }
          return { settings, draft }
        }),

      updatePreferences: (patch) =>
        set((state) => {
          const settings = {
            ...state.settings,
            preferences: { ...state.settings.preferences, ...patch },
          }
          return {
            settings,
            draft: refresh(state.draft, settings, state.templates, state.generationSeed),
          }
        }),

      updateAI: (patch) =>
        set((state) => ({
          settings: { ...state.settings, ai: { ...state.settings.ai, ...patch } },
        })),

      exportData: () => {
        const state = get()
        return JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            app: 'O&M Letter Studio',
            version: 1,
            draft: state.draft,
            history: state.history,
            signers: state.signers,
            signatureSets: state.signatureSets,
            templates: state.templates,
            settings: state.settings,
          },
          null,
          2,
        )
      },

      importData: (json) => {
        try {
          const data = JSON.parse(json) as Partial<AppState>
          if (!data || typeof data !== 'object') return false
          set((state) => ({
            history: Array.isArray(data.history) ? data.history : state.history,
            signers: Array.isArray(data.signers) ? data.signers : state.signers,
            signatureSets: Array.isArray(data.signatureSets)
              ? data.signatureSets
              : state.signatureSets,
            templates: data.templates ?? state.templates,
            settings: data.settings ?? state.settings,
            draft: data.draft ?? state.draft,
          }))
          get().showToast('Respaldo importado correctamente.')
          return true
        } catch {
          get().showToast('El archivo no contiene un respaldo válido.', 'error')
          return false
        }
      },

      clearAllData: () => {
        const draft = createDraft('pasantia', DEFAULT_SETTINGS, [], DEFAULT_TEMPLATES)
        set({
          draft,
          history: [],
          signers: DEFAULT_SIGNERS,
          signatureSets: DEFAULT_SIGNATURE_SETS,
          templates: DEFAULT_TEMPLATES,
          settings: DEFAULT_SETTINGS,
          generationSeed: 0,
          route: 'generador',
        })
        get().showToast('Todos los datos locales fueron restablecidos.', 'info')
      },
    }),
    {
      name: 'om-letter-studio-v1',
      version: 1,
      partialize: (state) => ({
        draft: state.draft,
        history: state.history,
        signers: state.signers,
        signatureSets: state.signatureSets,
        templates: state.templates,
        settings: state.settings,
        generationSeed: state.generationSeed,
      }),
    },
  ),
)
