// Google Identity Services is loaded only when the integrations page is used.
interface TokenResponse {
  access_token?: string
  error?: string
  scope?: string
}

interface GoogleIdentity {
  initTokenClient(options: {
    client_id: string
    scope: string
    include_granted_scopes: boolean
    callback: (response: TokenResponse) => void
    error_callback: (error: { type: string }) => void
  }): { requestAccessToken(): void }
}

declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleIdentity } }
  }
}

export const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()
let loading: Promise<void> | undefined

export function loadGoogleIdentity() {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      const fail = () => {
        script.remove()
        loading = undefined
        reject(new Error('Google authorization could not be loaded.'))
      }
      script.onload = () => window.google?.accounts?.oauth2 ? resolve() : fail()
      script.onerror = fail
      document.head.appendChild(script)
    })
  }
  return loading
}

export function authorizeGoogle(permission: 'analytics.readonly' | 'gmail.send'): Promise<string> {
  const oauth = window.google?.accounts?.oauth2
  if (!googleClientId || !oauth) return Promise.reject(new Error('Google authorization is unavailable.'))
  const scope = `https://www.googleapis.com/auth/${permission}`
  return new Promise((resolve, reject) => {
    oauth.initTokenClient({
      client_id: googleClientId,
      scope,
      include_granted_scopes: false,
      callback: (response) => {
        if (response.error || !response.access_token || !response.scope?.split(' ').includes(scope)) {
          reject(new Error('Google permission was not granted.'))
        } else {
          resolve(response.access_token)
        }
      },
      error_callback: ({ type }) => reject(new Error(type === 'popup_closed'
        ? 'Google authorization was cancelled.'
        : 'Could not open Google authorization. Allow pop-ups and try again.')),
    }).requestAccessToken()
  })
}
