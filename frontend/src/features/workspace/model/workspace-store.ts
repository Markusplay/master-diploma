import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DateRange } from '@/shared/types/product-analytics'

interface WorkspaceState {
  dateRange: DateRange
  setDateRange: (dateRange: DateRange) => void
}

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10)
}

function getDefaultDateRange(): DateRange {
  const endDate = new Date()
  const startDate = new Date(endDate)
  startDate.setDate(endDate.getDate() - 30)

  return {
    startDate: toDateInputValue(startDate),
    endDate: toDateInputValue(endDate),
  }
}

function isDateRange(value: unknown): value is DateRange {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    value !== null &&
    'startDate' in value &&
    'endDate' in value &&
    typeof value.startDate === 'string' &&
    typeof value.endDate === 'string'
  )
}

export function normalizeDateRange(value: unknown): DateRange {
  const fallback = getDefaultDateRange()

  if (!isDateRange(value) || !value.startDate || !value.endDate) {
    return fallback
  }

  return value.startDate <= value.endDate
    ? value
    : { startDate: value.endDate, endDate: value.startDate }
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      dateRange: getDefaultDateRange(),
      setDateRange: (dateRange) => set({ dateRange: normalizeDateRange(dateRange) }),
    }),
    {
      name: 'product-analytics-workspace',
      version: 2,
      migrate: (persistedState) => {
        const state = persistedState as Partial<WorkspaceState> | undefined

        return {
          ...state,
          dateRange: normalizeDateRange(state?.dateRange),
        }
      },
    },
  ),
)
