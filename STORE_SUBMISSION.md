# Getting Vyra onto the App Store & Play Store

This walks through what's left after development to actually publish Vyra.
None of these steps can be done for you by an AI — they need your own
accounts, payment, and identity verification — but everything on the
*app's* side (icons, build config, account deletion) is already in place.

## 1. Accounts you'll need

| | Cost | Notes |
|---|---|---|
| Apple Developer Program | $99/year | Required for iOS, even for internal testing on real devices |
| Google Play Console | $25 one-time | New personal accounts must run a closed test with real testers for ~14 days before going to public production |
| Expo/EAS account | Free | [expo.dev](https://expo.dev) — needed to run cloud builds |

## 2. Install the EAS CLI and log in

```bash
npm install -g eas-cli
eas login
```

## 3. Configure the project (already mostly done)

`eas.json` is already set up with `development` / `preview` / `production`
build profiles. Run this once to link the project to your Expo account:

```bash
eas build:configure
```

This will ask to confirm/generate an EAS `projectId` in `app.json` — accept it.

## 4. Build

```bash
# A quick internal build to test on a real device first
eas build --profile preview --platform all

# The real submission build
eas build --profile production --platform all
```

The free EAS tier includes 15 iOS + 15 Android builds/month, which is
plenty at this stage.

## 5. Assets already prepared

- `assets/icon.png` — 1024×1024 app icon
- `assets/adaptive-icon.png` — Android adaptive icon foreground layer
- `assets/splash-icon.png` — splash screen mark

## 6. What you still need to prepare yourself

- **Screenshots.** Both stores require real screenshots from a device or
  simulator, at specific sizes (e.g. 6.7" iPhone, plus a couple of Android
  sizes). Run a preview build, take a few from the Feed, Profile, and
  Create screens.
- **Store listing text.** App name, short + full description, keywords
  (iOS), category.
- **Privacy policy URL.** Fill in `PRIVACY_POLICY.md` and publish it
  somewhere with a public URL (GitHub Pages, Notion, your own site). Both
  stores require this before you can submit.
- **Content rating questionnaire** (Play Console) and **age rating**
  (App Store Connect) — a few questions about user-generated content,
  since Vyra has photo posting.
- **Account deletion.** Already implemented in-app (Profile → Delete
  account) — both stores require this for apps with account creation, so
  this is done, not a TODO.

## 7. Submit

```bash
eas submit --platform ios --profile production
eas submit --platform android --profile production
```

`eas submit` uses the credentials from your Apple/Google accounts — it'll
prompt you to authenticate the first time.

## 8. Review times (typical, not guaranteed)

- **Apple:** usually 1–3 days per submission
- **Google:** fast for updates once established, but a **new personal
  account's first production release** is gated behind the ~14-day closed
  testing period mentioned above — budget 2–3 weeks for your very first
  release.

## Realistic sequencing

Given this is a solo project, a reasonable order is: get a preview build
running on your own phone via `eas build --profile preview` first, use it
for a while, fix anything that only shows up in a real build (not Expo
Go) — then start the store accounts and submission process once you're
happy with it.
