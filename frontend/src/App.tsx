import { RouterProvider } from '@tanstack/react-router'
import { Toaster } from 'sonner'
import { AppProviders } from '@/app/providers'
import { router } from '@/app/router'
import '@/shared/i18n/i18n'
import './index.css'

export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </AppProviders>
  )
}
