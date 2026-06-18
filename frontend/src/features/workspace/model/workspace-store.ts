import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { DateRangeOption } from '@/shared/types/product-analytics'

interface WorkspaceState {
  product: string
  dateRange: DateRangeOption
  setProduct: (product: string) => void
  setDateRange: (dateRange: DateRangeOption) => void
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      product: 'Analytics Cloud',
      dateRange: '30d',
      setProduct: (product) => set({ product }),
      setDateRange: (dateRange) => set({ dateRange }),
    }),
    {
      name: 'product-analytics-workspace',
    },
  ),
)
