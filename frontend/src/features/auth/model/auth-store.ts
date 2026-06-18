import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '@/shared/api/product-analytics-api'
import type { LoginRequest, RegisterRequest, User } from '@/shared/types/product-analytics'

interface AuthState {
  token: string | null
  user: User | null
  login: (payload: LoginRequest) => Promise<void>
  register: (payload: RegisterRequest) => Promise<void>
  forgotPassword: (email: string) => Promise<string>
  logout: () => void
  hydrateFromStorage: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: localStorage.getItem('auth_token'),
      user: localStorage.getItem('user_data') ? (JSON.parse(localStorage.getItem('user_data') || '{}') as User) : null,
      login: async (payload) => {
        const response = await authApi.login(payload)
        localStorage.setItem('auth_token', response.token)
        localStorage.setItem('user_data', JSON.stringify(response.user))
        set({ token: response.token, user: response.user })
      },
      register: async (payload) => {
        const response = await authApi.register(payload)
        localStorage.setItem('auth_token', response.token)
        localStorage.setItem('user_data', JSON.stringify(response.user))
        set({ token: response.token, user: response.user })
      },
      forgotPassword: async (email) => {
        const response = await authApi.forgotPassword({ email })
        return response.message
      },
      logout: () => {
        authApi.logout()
        set({ token: null, user: null })
      },
      hydrateFromStorage: () => {
        const token = localStorage.getItem('auth_token')
        const user = localStorage.getItem('user_data')
        set({ token, user: user ? (JSON.parse(user) as User) : null })
      },
    }),
    {
      name: 'product-analytics-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    },
  ),
)
