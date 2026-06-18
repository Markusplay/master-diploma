import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemePreference } from '@/shared/types/product-analytics'

interface ThemeState {
  theme: ThemePreference
  setTheme: (theme: ThemePreference) => void
  toggleTheme: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
    }),
    {
      name: 'product-analytics-theme',
    },
  ),
)
