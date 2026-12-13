# Prompt 4 — Login, Register, and Google Auth Integration

**Original:** "is every lpgin and regis is propelry integrta and google auth bhi if not then first implement it"

**English:** Are login and registration properly integrated, and is Google auth also implemented? If not, implement it first.

**Context:** The user found that LoginPage and RegisterPage were UI stubs — they had form layouts but did not capture input, call the API, handle errors, or manage loading states. Google OAuth buttons existed but were empty stubs (`onClick={() => { /* Google OAuth */ }}`). The `googleAuthUrl()` function existed in `auth.api.ts` but was not wired to any button.

**State Before Implementation:**
- LoginPage: Form with email/password fields but no state, no onSubmit handler, no API call, Google button was a no-op
- RegisterPage: Form with name/email/password fields but no state, no onSubmit handler, no API call, Google button was a no-op
- `auth.api.ts`: Had `register()`, `login()`, `getMe()`, `adminCheck()`, `googleAuthUrl()` functions but none were used by the pages

**Implementation Details:**

**LoginPage.tsx** (fully wired):
- State: `email`, `password`, `error`, `isSubmitting`
- Uses `useAuth()` hook's `login` function and `isLoading` state
- Form `onSubmit` calls `authLogin({ email, password })` with try/catch
- Error display using `getApiError(err).message`
- Loading/disabled state on submit button
- Google OAuth: `window.location.href = googleAuthUrl()`
- "Create one" link navigates to `/register` using `Link`

**RegisterPage.tsx** (fully wired):
- State: `name`, `email`, `password`, `error`, `isSubmitting`
- Uses `useAuth()` hook's `register` function and `isLoading` state
- Form `onSubmit` calls `authRegister({ name, email, password })` with try/catch
- Error display using `getApiError(err).message`
- Loading/disabled state on submit button
- Google OAuth: `window.location.href = googleAuthUrl()`
- "Sign in" link navigates to `/login` using `Link`

**Verification:**
- TypeScript typecheck passes (`tsc -b` — no errors)
- All auth pages properly call the API layer (`auth.api.ts`)
- Auth state managed via `AuthProvider`/`useAuth` with sessionStorage token persistence
- `RootLayout.tsx` wraps everything in `AuthProvider`
- `Navbar.tsx` reflects auth state (Log in/Get Started vs avatar menu + My Bookings/Admin/Log out)

**Commit:** All changes committed as `ed32f08` — `feat: wire auth, events, bookings, and admin pages to live API`
