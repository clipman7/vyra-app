# Vyra — mobile app

Connect. Create. Inspire.

This is a real, working slice of the Vyra concept: auth, profiles, a photo
feed, and offline support, built on Expo (React Native) + Supabase. It's
meant to be a solid foundation you actually run today, not a mockup —
everything here is wired end-to-end against a live database.

It deliberately does **not** try to build every feature from the original
brief (stories, reels, live streaming, messaging, marketplace, etc.) in one
shot — see [Where to go from here](#where-to-go-from-here) for why, and how
to add them incrementally on top of this foundation.

## What's implemented

- **Auth** — email/password sign-up and sign-in via Supabase Auth, session
  persisted on-device, protected routes, working "forgot password" flow,
  and in-app **account deletion** (required by both app stores for apps
  that support account creation).
- **Profiles** — username, display name, bio, avatar; edit-profile modal
  with image upload.
- **Feed** — paginated post list, pull-to-refresh, infinite scroll,
  optimistic like/unlike.
- **Create post** — pick a photo from the library, add a caption, publish.
- **Real offline support** — the feed is cached locally (SQLite) so it's
  still viewable with no connection; likes/unlikes and new posts made while
  offline are queued and automatically sync once you're back online, with
  a live "N syncing" indicator and a "Posting…" state on queued posts. See
  `lib/offline-store.native.ts` and `lib/offline-sync.ts`.
- **Live connection indicator** — shows Wi-Fi / mobile data / offline in
  the feed header.
- **Design identity** — a distinctive "aura" gradient (violet → coral) used
  as the one signature accent: the wordmark, primary buttons, and the
  ringed avatar. The sign-in/sign-up screens use a clean, Instagram-style
  layout (minimal filled fields, one primary button) with Vyra's own
  colors. Tokens live in `lib/theme.ts`.
- **Store-submission prep** — real app icon + adaptive icon + splash
  assets, `eas.json` build profiles, a privacy policy template, and a
  step-by-step submission checklist (see below).

## Tech stack

- Expo SDK 57 (React Native 0.86, React 19) + Expo Router (file-based
  navigation) + TypeScript
- Supabase: Postgres, Auth, Storage, Row Level Security
- SQLite (`expo-sqlite`) for the offline cache/write-queue, native only
- `expo-image-picker`, `expo-linear-gradient`, `@react-native-community/netinfo`

## Prerequisites

- Node.js 20+
- A free [Supabase](https://supabase.com) project
- The **Expo Go** app on your phone (easiest way to run this), or an
  Android/iOS simulator, or `npx expo run:ios` / `run:android` for a dev build

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create your Supabase project and run the schema

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your project dashboard.
3. Run `supabase/migrations/0001_init.sql`, then
   `supabase/migrations/0002_account_deletion.sql`, in that order. The
   first creates the `profiles`, `posts`, and `likes` tables with Row
   Level Security policies plus the `post-images` and `avatars` storage
   buckets; the second adds the account-deletion function.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Fill in `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from
your Supabase project's **Settings → API** page.

> By default Supabase requires email confirmation before a new account can
> sign in. For faster local testing you can turn this off under
> **Authentication → Providers → Email → Confirm email**, or just click the
> confirmation link Supabase emails to you.

### 4. Run it

```bash
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS), or press
`w` for web, `a` for an Android emulator, `i` for an iOS simulator.

If you haven't done steps 2–3 yet, the app shows a friendly "Supabase isn't
set up yet" screen instead of crashing.

## Project structure

```
app/
  _layout.tsx          root layout: providers, auth-loading/config gate, modal stack
  index.tsx             redirects to /(tabs) or /(auth) based on session
  (auth)/
    sign-in.tsx           includes the forgot-password flow
    sign-up.tsx
  (tabs)/
    index.tsx            Feed — offline cache, pending-post queue, sync badge
    create.tsx             Create post — queues locally, syncs in the background
    profile.tsx             Profile + post grid + delete account
  edit-profile.tsx        modal: edit display name / bio / avatar
components/               PostCard, Avatar, GradientButton, TextField, ...
lib/
  supabase.ts             Supabase client (AsyncStorage-backed session)
  auth-context.tsx        session + profile state, sign in/up/out/delete
  offline-store.native.ts SQLite cache + write queue (native)
  offline-store.ts        in-memory fallback (web)
  offline-sync.ts         flushes the write queue against Supabase
  theme.ts                design tokens (color, type, spacing)
  types.ts                shared TypeScript types
supabase/migrations/      SQL schema + RLS policies + storage buckets
assets/                   app icon, adaptive icon, splash mark
eas.json                  EAS Build profiles (development/preview/production)
PRIVACY_POLICY.md         template — fill in and publish before submitting
STORE_SUBMISSION.md       step-by-step App Store / Play Store checklist
```

## Where to go from here

Reasonable next milestones, roughly in order of how naturally they build on
what's here:

1. **Follow graph + personalized feed.** Add a `follows` table and filter
   the feed to followed users, or rank by an engagement signal.
2. **Comments.** Same shape as `likes` — a new table + RLS policies + a
   comment sheet UI.
3. **Stories.** A new `stories` table with a 24-hour expiry, plus a
   horizontal tray above the feed.
4. **Messaging.** This is a meaningfully bigger feature (needs its own
   real-time subscriptions and a conversations/messages schema) — worth
   scoping as its own milestone rather than bolting on.
5. **Push notifications, video/reels, marketplace, live streaming, admin
   dashboard** — each of these is its own substantial project in the
   original brief; happy to scope and build any of them next.

## Publishing to the App Store / Play Store

See `STORE_SUBMISSION.md` for the full walkthrough. Short version: this repo
already has the build config and store-required assets ready; you'll need
your own Apple Developer ($99/yr) and Google Play Console ($25 one-time)
accounts to actually run `eas build` / `eas submit`, since those steps need
your identity and payment details, not just code.

## Known limitations

- Feed like-counts are computed by fetching each post's like rows
  client-side, which is fine at small scale but should become a SQL view or
  RPC (`select count(*)`) before this has real traffic.
- The offline write queue detects "still offline vs. real error" with a
  simple heuristic (checking the error message for network-ish keywords).
  Good enough for this stage, but worth hardening before real traffic.
- The offline cache/queue is native-only; the web build works fine online
  but doesn't cache the feed or persist a queue across a page reload.
- The offline cache isn't scoped per-account — if more than one person
  signs into the same device, their cached posts can mix. Fine for a
  single-user dev/demo device, worth fixing before multi-account use.
- No comments, stories, reels, messaging, marketplace, live streaming, or
  admin tooling yet — see roadmap above.
- No automated tests yet.
