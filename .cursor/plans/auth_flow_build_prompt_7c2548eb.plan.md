---
name: Auth Flow Build Prompt (Google OAuth Only)
overview: A complete, self-contained agent prompt to build a Google-only OAuth authentication flow (no email/password, no sign-up form, no magic link, no password reset) for any LPL internal React + Vite + Tailwind + React Router v6 application backed by Supabase.
todos:
  - id: copy-prompt
    content: Copy everything from "TASK" heading onwards and paste it as the first agent message in the new project
    status: pending
  - id: replace-tokens
    content: "Before pasting, fill in: YOUR_DASHBOARD_ROUTE, YOUR APP NAME, tagline, and logo/branding image paths"
    status: pending
  - id: google-oauth-supabase
    content: Enable Google provider in Supabase Dashboard and add Google OAuth Client ID + Secret (from Google Cloud Console)
    status: pending
  - id: add-env
    content: Create .env.local in the new project with the new Supabase project URL and anon key
    status: pending
  - id: supabase-urls
    content: Configure Site URL and Redirect URLs in the new Supabase Dashboard
    status: pending
  - id: netlify-config
    content: Add netlify.toml with SPA redirect rule if deploying to Netlify
    status: pending
isProject: false
---


# LPL Internal Tool — Google OAuth Auth Flow Agent Prompt

Copy everything from the **TASK** heading below and paste it as your first message in the new project's Cursor Agent session.

---

## How the Google OAuth flow works (user journey)

Before building, here is the complete end-to-end journey for every user:

```mermaid
flowchart TD
    A([User visits any URL]) --> B{Session valid?}
    B -- Yes --> C([Dashboard / protected page])
    B -- No --> D[ProtectedRoute redirects to /login]
    D --> E[Login page renders\nwith Sign in with Google button]
    E --> F[User clicks Sign in with Google]
    F --> G["signInWithOAuth('google') called\nSupabase redirects browser to Google"]
    G --> H[Google shows consent screen\nUser selects their LPL Google account]
    H --> I[Google sends auth code to Supabase]
    I --> J[Supabase exchanges code for tokens\nRedirects browser to /auth/callback?code=...]
    J --> K[AuthCallbackWrapper mounts\nCalls exchangeCodeForSession with code param]
    K --> L{Exchange successful?}
    L -- No --> M[Show error + Return to login link]
    L -- Yes --> N[Session established in Supabase client\nonAuthStateChange fires in AuthContext\nuser state is set]
    N --> O[Page redirects to YOUR_DASHBOARD_ROUTE]
    O --> C
    C --> P[User clicks Sign out]
    P --> Q[supabase.auth.signOut called\nSession cleared\nUser redirected to /login]
```

**Key points:**
- There is no sign-up form. Any LPL team member with a Google account can sign in. Supabase automatically creates a new user record on first sign-in.
- There is no email/password form, no magic link, no forgot password, and no reset password page.
- The only public routes are `/login` and `/auth/callback`. Everything else requires an authenticated session.
- Optionally, after exchange you can check `user.email` ends with `@lpl.com` (or your LPL domain) and sign out non-LPL accounts immediately — see Section 12.

---

## TASK

Build the Google OAuth-only authentication flow for this React + Vite + Tailwind CSS + React Router v6 application. The auth backend is Supabase. Follow every detail below exactly. Do not build email/password login, sign-up forms, magic links, or password reset flows — this app uses Google OAuth exclusively.

---

## 1. Dependencies to install

```
npm install @supabase/supabase-js react-router-dom lucide-react
```

Tailwind CSS must already be installed and configured. If it is not, install and configure it first before continuing.

---

## 2. Environment variables

Create `.env.local` in the project root:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

Also create `.env.example` (committed to git, no real values):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

---

## 3. File structure to create

```
src/lib/supabase.js
src/contexts/AuthContext.jsx
src/components/AuthPageLayout.jsx
src/components/ProtectedRoute.jsx
src/pages/LoginPage.jsx
```

That is all. No SignUpPage, ForgotPasswordPage, or ResetPasswordPage.

---

## 4. `src/lib/supabase.js`

```js
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublishableKey && supabaseUrl.startsWith('http')
)

const NOT_CONFIGURED_MESSAGE =
  'Supabase not configured. Copy .env.example to .env.local, set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY, then restart the dev server.'

if (!isSupabaseConfigured) {
  console.warn(NOT_CONFIGURED_MESSAGE)
}

function createSupabaseStub() {
  const err = new Error(NOT_CONFIGURED_MESSAGE)
  err.code = 'SUPABASE_NOT_CONFIGURED'
  const reject = () => Promise.reject(err)
  const throwNow = () => { throw err }
  return {
    auth: new Proxy({}, { get: () => reject }),
    from: throwNow,
    rpc: throwNow,
    functions: { invoke: reject },
  }
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey)
  : createSupabaseStub()

export const supabaseNotConfiguredMessage = NOT_CONFIGURED_MESSAGE
```

---

## 5. `src/contexts/AuthContext.jsx`

This context only exposes what is needed for Google OAuth: session state, `signInWithOAuth`, and `signOut`. No password or OTP methods.

```jsx
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    }).catch(() => setLoading(false))

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signInWithOAuth = async (provider = 'google') => {
    if (!isSupabaseConfigured) {
      return { data: null, error: { message: 'Supabase is not configured. See .env.local and restart the dev server.' } }
    }
    return supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ user, session, loading, signInWithOAuth, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
```

---

## 6. `src/components/AuthPageLayout.jsx`

Two-column layout. Left panel (white) holds the form via `{children}`. Right panel (dark, `bg-slate-950`) holds a branding image and tagline.

**IMPORTANT:** Replace `/logo.png`, `/branding.png`, `YOUR APP NAME`, and the tagline with the correct values for this project. The structure and Tailwind classes stay the same.

```jsx
export function AuthPageLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel — form */}
      <div className="flex w-full flex-col justify-between bg-white px-6 py-8 sm:w-[48%] sm:px-12 sm:py-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8">
            <img src="/logo.png" alt="App Logo" className="h-20 w-20 object-contain" />
          </div>
          {children}
        </div>
      </div>

      {/* Right panel — branding */}
      <div className="relative hidden min-h-screen flex-1 overflow-hidden bg-slate-950 sm:block">
        <img
          src="/branding.png"
          alt="Branding"
          className="relative inset-0 h-30 w-30 object-cover object-center opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 pb-12 text-white">
          <h2 className="text-xl font-medium tracking-tight sm:text-3xl">YOUR APP NAME</h2>
          <p className="mt-2 max-w-md text-sm font-normal text-slate-300 sm:text-base">
            Your one-line app description for LPL team members
          </p>
        </div>
      </div>
    </div>
  )
}
```

---

## 7. `src/components/ProtectedRoute.jsx`

```jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', minHeight: '100vh', background: '#0f172a' }}>
        Loading...
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
```

---

## 8. `src/pages/LoginPage.jsx`

This page has a single purpose: let the user click "Sign in with Google". No email/password fields, no magic link toggle, no sign-up link, no forgot password link.

State: `error` (string), `loading` (boolean).

**Logic:**
- On button click, call `signInWithOAuth('google')` from `useAuth`.
- Supabase immediately redirects the browser to Google — no navigation is needed in this component after calling the function.
- If the call returns an error before redirecting (e.g. Supabase not configured), display it in a rose error banner.
- Set `loading = true` while initiating; the browser will navigate away on success so there is no need to set it back to false on the happy path.

**UI structure (inside `AuthPageLayout`):**
- Heading: `Sign in` in `text-xl font-bold text-slate-900`
- Subheading: `Sign in with your LPL Google account` in `text-sm text-slate-500`
- Error banner (conditional): `rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700`
- Google sign-in button: active (NOT disabled), with the Google SVG logo and text "Sign in with Google". Styled: `w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-70`
- When `loading` is true, change button text to `'Redirecting to Google...'` and set `disabled`

**Google SVG logo** (inline, same as used in OrbitfyView 2):

```jsx
<svg className="h-4 w-4" viewBox="0 0 24 24">
  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
</svg>
```

- Below the button, a small note in `text-xs text-slate-400 text-center mt-4`: `"For LPL team members only. Use your LPL-issued Google account."`

---

## 9. Auth Callback (inline component in `App.jsx`)

Define `AuthCallbackWrapper` inside `App.jsx`. This component handles the return from Google OAuth. Supabase uses the PKCE flow by default — Google redirects back to `/auth/callback?code=...` and the app must exchange that code for a session.

```jsx
function AuthCallbackWrapper() {
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError(supabaseNotConfiguredMessage)
      return
    }

    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')
    const errorParam = params.get('error')
    const errorDescription = params.get('error_description')

    // Google declined or user cancelled
    if (errorParam) {
      setError(errorDescription || errorParam)
      return
    }

    if (code) {
      // Exchange the PKCE code for a session
      supabase.auth.exchangeCodeForSession(code).then(({ error }) => {
        if (error) {
          setError(error.message)
        } else {
          // Session is now active; AuthContext will pick it up via onAuthStateChange.
          // Replace the URL with the dashboard path to remove the code from the address bar.
          window.location.replace('/YOUR_DASHBOARD_ROUTE')
        }
      })
    } else {
      // No code param — check if a session already exists (e.g. reloaded the callback URL)
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          window.location.replace('/YOUR_DASHBOARD_ROUTE')
        } else {
          window.location.replace('/login')
        }
      })
    }
  }, [])

  if (error) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', minHeight: '100vh', background: '#0f172a' }}>
        <p style={{ color: '#fca5a5', marginBottom: '0.5rem' }}>Sign in failed</p>
        <p style={{ color: '#94a3b8', marginBottom: '1rem' }}>{error}</p>
        <a href="/login" style={{ color: '#3b82f6' }}>Return to login</a>
      </div>
    )
  }

  return (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', minHeight: '100vh', background: '#0f172a' }}>
      Signing you in...
    </div>
  )
}
```

Replace `/YOUR_DASHBOARD_ROUTE` with the main dashboard path.

---

## 10. `src/App.jsx` — Route registration

```jsx
import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured, supabaseNotConfiguredMessage } from './lib/supabase'
import { ProtectedRoute } from './components/ProtectedRoute'
import { LoginPage } from './pages/LoginPage'
// Import your dashboard/app pages here

// AuthCallbackWrapper defined here (see Section 9)

export default function App() {
  return (
    <Routes>
      {/* Public auth routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/auth/callback" element={<AuthCallbackWrapper />} />

      {/* Root and catch-all redirect */}
      <Route path="/" element={<Navigate to="/YOUR_DASHBOARD_ROUTE" replace />} />
      <Route path="*" element={<Navigate to="/YOUR_DASHBOARD_ROUTE" replace />} />

      {/* Protected routes — wrap each one in ProtectedRoute */}
      <Route
        path="/YOUR_DASHBOARD_ROUTE"
        element={
          <ProtectedRoute>
            <YourDashboardPage />
          </ProtectedRoute>
        }
      />
      {/* Add more protected routes following the same pattern */}
    </Routes>
  )
}
```

---

## 11. `src/main.jsx` — Wrap the tree

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext.jsx'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
```

---

## 12. Optional: restrict sign-in to LPL email domain only

If you want to ensure only `@yourlpldomain.com` accounts can access the tool, add this check inside `AuthCallbackWrapper` immediately after a successful `exchangeCodeForSession`:

```js
supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
  if (error) {
    setError(error.message)
    return
  }
  const email = data?.user?.email ?? ''
  if (!email.endsWith('@yourlpldomain.com')) {
    supabase.auth.signOut()
    setError('Access is restricted to LPL team members. Please use your LPL Google account.')
    return
  }
  window.location.replace('/YOUR_DASHBOARD_ROUTE')
})
```

Replace `@yourlpldomain.com` with the actual LPL email domain.

---

## 13. Supabase Dashboard settings (manual, do once per project)

### URL Configuration
- **Site URL**: your production domain, e.g. `https://yourtool.lpl.com`
- **Redirect URLs** — add all of these:
  - `http://localhost:5173/auth/callback`
  - `https://yourtool.lpl.com/auth/callback`
  - Any Netlify/Vercel preview deploy URLs

### Enable Google OAuth Provider
1. Go to **Authentication → Providers → Google**
2. Enable the Google provider
3. Enter **Client ID** and **Client Secret** from Google Cloud Console
4. In Google Cloud Console: add `https://<your-supabase-project-ref>.supabase.co/auth/v1/callback` as an Authorized Redirect URI

---

## 14. Netlify deployment config (if using Netlify)

```toml
[build]
  publish = "dist"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 15. Summary of all route paths

- `/login` — public, single Google sign-in button
- `/auth/callback` — public, handles OAuth code exchange
- All other routes — protected via `ProtectedRoute`, redirect to `/login` if no session

---

## 16. Things to customize per project

- `/logo.png` and `/branding.png` in `public/` — replace with project assets
- App name and tagline in `AuthPageLayout`
- `YOUR_DASHBOARD_ROUTE` in `AuthCallbackWrapper`, `App.jsx` root redirect, and catch-all redirect
- LPL email domain in the optional domain restriction check (Section 12)
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`
- Supabase dashboard: redirect URL allowlist, Google OAuth Client ID and Secret

---

## 17. Design tokens / visual system

- Auth page background: `bg-white` (left panel)
- Google button: `w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-70`
- Error banner: `rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700`
- Right panel background: `bg-slate-950`
- Form max-width: `max-w-sm` centered in the left panel
- Heading: `text-xl font-bold text-slate-900`
- Subheading: `text-sm text-slate-500`
