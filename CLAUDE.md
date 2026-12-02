# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Expo / React Native (new architecture) dating app with Material Design via `react-native-paper`. Talks to a separate Django REST backend (JWT auth) and uploads photos directly to AWS S3 via presigned URLs.

## Sibling repo & shared API contract

This app's only backend is **`top-five-backend`** (local path `../top-five-backend`) — Django 5.2 + DRF, Postgres, SimpleJWT, S3 presigned uploads. Run it with `source .venv/bin/activate && python manage.py runserver` (tests: `pytest`); point this app at it with `API_URL` in `.env`.

**The HTTP contract lives in one place: [`../top-five-backend/CONTRACT.md`](../top-five-backend/CONTRACT.md)** — endpoints, request/response shapes, token lifetimes, error `code`s, the photo-upload convention. Read it before touching `src/api`, `src/hooks/queries.ts`, `src/hooks/mutations.ts` or `src/types`. Rules:

- A change to what this app sends or expects is a contract change: update `CONTRACT.md` and the backend together.
- **List endpoints** (`potential_matches`, `matches`, `messages`) may return a bare array / `{ matches }` *or* a DRF page `{ count, next, previous, results }` depending on the backend's `PAGINATE_LISTS` flag. Always read them through `toList()` in `src/hooks/queries.ts`.
- **Email verification** is gated by the backend's `REQUIRE_EMAIL_VERIFICATION`: signup may return `verification_required: true` with no tokens (→ `VerifyEmail` screen), and login may fail with `code: "email_not_verified"`. Branch on `getApiError(err).code` (`src/hooks/mutations.ts`), never on message text.
- **Deep links**: emails link to `<FRONTEND_URL>/verify?token=…` and `/reset?token=…`; the `linking` config in `App.tsx` (scheme `topfive://`, set in `app.json`) routes them to `VerifyEmailScreen` / `ResetPasswordScreen`.
- **Tokens**: access 15 min, refresh 14 days, rotating — the request interceptor in `src/api/apiClient.ts` refreshes transparently; public endpoints must be listed in its `publicPaths` and called with the exact same path string.
- **Photos**: S3 keys are `user_{id}/photo_{i}.jpg`; `findUrlByPhotoNumber` depends on that suffix. Never show another user's `email` — the backend no longer sends it (`user_details` is `{id, first_name, last_name}`).
- **Config**: production `API_URL` comes from EAS environment variables (`eas.json` build profiles set `environment`), never from a committed file. `.env` is gitignored — keep secrets and tokens out of it.

## Commands

- `npm start` — Expo dev server
- `npm run ios` / `npm run android` / `npm run web` — platform builds (uses `expo-dev-client`, not Expo Go)
- `npm test` — Jest (preset: `jest-expo`)
- `npm run test:watch` / `npm run test:coverage`
- Single test: `npx jest src/screens/__tests__/LoginScreen.test.js` (or `-t "test name"`)
- Node version: `20.13.1` (see `.nvmrc`)

## Environment

`API_URL` is read from `.env` via `react-native-dotenv` and imported as `import { API_URL } from '@env'` (typed in `src/types/env.d.ts`). The Axios client adjusts its timeout if `API_URL` contains `ngrok`. Restart Metro after changing `.env`.

## Architecture

**Entry / providers.** `App.tsx` wraps the tree in this order — `QueryClientProvider` → `AuthProvider` → `PaperProvider(customTheme)` → `GestureHandlerRootView` → `NavigationContainer` → `MainComponents`.

**Navigation.** `MainComponents` is the root navigator (native-stack, `@react-navigation/native-stack`) and branches on `useAuth().isLoggedIn`:
- **Logged out** → auth stack: `Login`, `Signup`.
- **Logged in** → `LoggedInNavigator`, which fetches the profile and **gates on onboarding**: if `!profile.preferred_gender` it shows `Onboarding` (matching needs gender/preferred-gender/age or `potential_matches` returns empty); otherwise it shows `Tabs` (the bottom tab bar: `Profile` / `SwipeCards` / `Matches`) plus a pushable `Chat` screen.

`Chat` lives in the logged-in stack as a sibling of `Tabs`, so `navigation.navigate('Chat', { matchId, name })` works from inside any tab (e.g. `MatchesScreen`). Note: native-stack here requires the `id={'...' as undefined}` prop workaround (same as `TabNavigator`).

**Auth flow.** Tokens live exclusively in `expo-secure-store` under keys defined by the `SSKey` enum in `src/utils/secureStoreManager.ts` (`access_token`, `refresh_token`, `user_id`). `AuthContext` only tracks the `isLoggedIn` boolean — user data is fetched via React Query, not stored in context. On every request, `src/api/apiClient.ts`'s request interceptor:
1. Skips auth for the public paths `api/users/login/`, `api/users/signup/`, `api/token/refresh/`.
2. Reads the access token from secure store and uses it if `isValidToken` (JWT `exp` check) passes.
3. Otherwise, if the refresh token is itself still valid, calls `api/token/refresh/` and persists the new pair via `saveTokenAndUserIdToSS`.
4. If there is no usable access **or** refresh token, it clears stored auth (`deleteTokenAndUserIdFromSS`) and calls `triggerAuthFailure()` from `src/api/authEvents.ts`. `AuthContext` subscribes to that event (`setOnAuthFailure`) and flips `isLoggedIn` to false — this is the bridge that lets the plain-module interceptor force a logout from outside React.

When adding endpoints, do **not** manually attach `Authorization` headers — the interceptor handles it. The `user_id` is only stored at login/signup; always retrieve it through `getSecureStoreUID()` rather than caching it.

**Data layer.** All server state goes through TanStack Query. Queries live in `src/hooks/queries.ts`, mutations in `src/hooks/mutations.ts`. Query keys in use: `['profile']`, `['potentialMatches']`, `['matches']`, `['messages', matchId]` (polled via `refetchInterval` while a chat is open), `['profileChoices']` (cached with `staleTime: Infinity` since it's enum metadata), `['user']`, `['login']`, `['signup']`, `['logout']`, `['swipe']`, `['sendMessage', matchId]`, `['uploadPhotos']`. Mutations update the cache via `setQueryData` and only `invalidateQueries` when needed (e.g. `useSwipe`/`useSendMessage` invalidate `['matches']`).

**Match loop & messaging.** `useSwipe` (`POST /api/users/swipe/` with `{ to_user, action: 'like'|'pass' }`) records a decision; a reciprocal like returns `{ matched: true, match }`, which `SwipeCards` surfaces as an "It's a match!" Snackbar. `MatchesScreen` cards navigate to `ChatScreen`, which uses `useMessages(matchId)` (polling) + `useSendMessage(matchId)` against `/api/users/matches/:matchId/messages/`. The matched user's id comes from the card's `user` field; the thread id is `match_id` (both supplied by `get_matches`).

**Photo upload.** Two-step S3 flow in `useUploadPhotosMutation`: PUT `api/users/get_presigned_urls/:userId/` with `photo_indexes`, then upload each file to its presigned URL with `expo-file-system`'s `uploadAsync`, then PATCH `api/users/update_profile/:userId/` with the stripped (no query string) S3 URLs. The matching between a `PhotoUpload.key` and its presigned URL is regex-based (`photo_${key}\.[^/]+$`) — preserve that filename convention on the backend side.

**Profile types.** `src/types/profile.ts` mirrors the Django model: every enum-style field has both a raw value (e.g. `gender`) and a server-rendered `*_display` string. Use `useProfileChoices()` (from `/api/users/profile_choices/`) to populate selectors — don't hardcode option lists. Profile editing is split into section components under `src/components/profile/` (`BasicInfoSection`, `LifeStyleSection`, `PersonalityValuesSection`, `FiltersSection`) and field primitives under `src/components/fields/`.

**Theming.** `src/constants/customTheme.ts` exports a single `MD3Theme` consumed by `PaperProvider`. Components should pull colors via `useTheme()` from `react-native-paper` rather than importing `customTheme` directly. The root `View` in `App.tsx` already applies `paddingTop: 48` and `backgroundColor: customTheme.colors.background`.

## Conventions / gotchas

- `tsconfig.json` has `"strict": false` — explicit nullability matters in this codebase, don't rely on the compiler to catch it.
- The Reanimated Babel plugin is **production-only** (see `babel.config.js`); the `react-native-paper/babel` plugin likewise. Don't move them to the default plugin list.
- `expo-secure-store` values are JSON-stringified on write and JSON-parsed on read by `secureStoreManager` — always go through that wrapper.
- `src/data/usersCardData.json` and `updated_usersCardData.json` are leftover local fixtures (the commented-out `queries.ts` fallbacks that referenced them were removed); they're no longer wired in but kept for ad-hoc use when the backend is unavailable.
- `jest.setup.js` mocks `secureStoreManager` and `expo-secure-store` globally but the mock **omits the `SSKey` enum** — code paths that go through `tokenManager` (e.g. `saveTokenAndUserIdToSS`) will hit `SSKey === undefined` in tests, so mock `../utils/tokenManager` directly (see `src/hooks/__tests__/mutations.test.tsx`). Components using `useNavigation` must be rendered inside a `NavigationContainer` in tests.
- New Architecture is enabled (`app.json`: `"newArchEnabled": true`); native modules must be Fabric-compatible.
