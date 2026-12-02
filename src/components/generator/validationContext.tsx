import { createContext, useContext } from 'react'
import type { ValidationIssue } from '../../types'

interface ValidationContextValue {
  show: boolean
  issues: ValidationIssue[]
}

export const ValidationContext = createContext<ValidationContextValue>({ show: false, issues: [] })

export function useFieldError(field: string): string | undefined {
  const { show, issues } = useContext(ValidationContext)
  if (!show) return undefined
  return issues.some((issue) => issue.field === field) ? 'Este dato es obligatorio.' : undefined
}

export function useValidation() {
  return useContext(ValidationContext)
}
