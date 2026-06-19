import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DateRangeOption } from '@/shared/types/product-analytics'

interface WorkspaceState {
  dateRange: DateRangeOption
  setDateRange: (dateRange: DateRangeOption) => void
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      dateRange: '30d',
      setDateRange: (dateRange) => set({ dateRange }),
    }),
    {
      name: 'product-analytics-workspace',
    },
  ),
)
