# Sherlock Tin

**Protect Your Privacy**
Created by Nguyen Trung Tin

Version 1.0.0 — a simple, lightweight, offline-first privacy tool for
personal use. No accounts, no cloud, no backend. Everything runs and
stays in the browser on your device.

## Features

1. **Lens Reflection Scan** — live camera with crosshair, optional
   flashlight and zoom, freeze-frame capture, and tap-to-mark suspected
   reflective spots. The app never claims "Camera Found" — only ever
   "possible reflective object."
2. **Infrared Camera Check** — live camera with zoom, brightness and
   contrast sliders, plus plain-language instructions for a dark-room
   infrared LED check.
3. **Privacy Checklist** — an offline checklist of common hidden-camera
   hiding spots across Hotel, Bedroom, Bathroom, Living Room, and Office,
   with per-category and overall progress.
4. **History** — locally saved records (date, location name, photo, notes)
   from your scans, with delete support.

Settings only contains **About** and **Clear History**, exactly as scoped
for V1.

## Stack

React 19 · Vite · TypeScript (strict) · TanStack Router (code-based,
code-split routes) · Tailwind CSS v4 · shadcn-style components (hand-built
on Radix UI primitives) · Zustand · Lucide Icons · Framer Motion
(installed, available for feature-specific animation; the app's shared
shell uses a zero-JS CSS fade for performance)

## CI/CD

- **`.github/workflows/ci.yml`** — runs on every push and pull request to
  `main`: `npm ci`, `npm run lint`, `npm run build`. A red X means the
  build or lint genuinely broke; nothing gets silently merged.
- **`.github/workflows/deploy.yml`** — on every push to `main`, builds
  with the GitHub Pages sub-path base, adds the `404.html` SPA-routing
  fallback, and deploys via GitHub's official Pages actions. Requires a
  one-time setup: repo **Settings → Pages → Source → GitHub Actions**.
  After that, every push to `main` auto-deploys - no separate hosting
  account needed, and `github.io` is HTTPS by default, so camera access
  and "Add to Home Screen" both work immediately.

## Deploying (required for iPhone / iPad)

Camera access and PWA installation both require HTTPS (localhost is
exempt, which is why `npm run dev` works fine for testing on a laptop).
To use Sherlock Tin on an iPhone or iPad, deploy it first. Three options:

**GitHub Pages (free, no account elsewhere, uses the workflow above)**
1. Push to GitHub.
2. Settings → Pages → Source → **GitHub Actions**.
3. Push to `main` (or re-run the workflow) — your app is live at
   `https://<username>.github.io/<repo-name>/`.

**Vercel**
```bash
npm i -g vercel
vercel deploy --prod
```

**Netlify**
```bash
npm i -g netlify-cli
netlify deploy --prod
```

Both configs (`vercel.json` / `netlify.toml`) already set:
- The build command and `dist` output directory.
- A catch-all rewrite to `index.html` (required — the router uses real
  browser history, so refreshing a deep link like `/history` would 404
  on a static host without this).
- A `Permissions-Policy: camera=(self)` header so camera access isn't
  blocked by the host's default policy.

Once deployed, open the HTTPS URL in Safari on iPhone/iPad, tap **Share
→ Add to Home Screen** to install it like a native app. On a laptop/
desktop with Chrome or Edge, the address bar will show an **Install**
icon.

## Getting Started (local development)

```bash
npm install
npm run dev      # start local dev server
npm run build    # type-check (tsc -b) + production build
npm run lint     # oxlint
npm run preview  # preview the production build locally
```

The camera features (`Lens Reflection Scan`, `Infrared Camera Check`)
require a secure context — `localhost` works for local development, but a
deployed build needs to be served over **HTTPS** for `getUserMedia` to
work in the browser.

## Project Structure

```
src/
  components/
    ui/           shadcn-style primitives (button, card, dialog, slider,
                   checkbox, progress, input, textarea, label)
    layout/        AppShell, PageHeader, ErrorBoundary, RouteLoadingFallback
    common/        CameraPreview, Crosshair, ErrorBanner, ConfirmDialog
  features/
    camera/        CameraStage + ZoomControl, shared by Lens Scan and Infrared
    home/          FeatureCard
    lens-scan/      LensScanControls, CapturedFrameView
    infrared/       (page-level, no extra components needed)
    checklist/      checklistData, ChecklistCategorySection, ChecklistItemRow
    history/        HistoryItemCard, SaveToHistoryDialog
  pages/            One component per route: Home, LensScan, Infrared,
                    Checklist, History, Settings, About, NotFound
  services/         camera.ts (getUserMedia, torch, zoom), storage.ts
                    (safe localStorage wrapper)
  hooks/            useCamera — stream lifecycle, capabilities, errors
  stores/           historyStore, checklistStore (Zustand, persisted via
                    services/storage)
  types/            Shared TypeScript types
  utils/            cn, id, date
  router.tsx        TanStack Router route tree (code-split, lazy-loaded)
  App.tsx           ErrorBoundary + RouterProvider
  main.tsx          Entry point
```

## Data & Privacy

- All data (History records, Checklist progress) is stored in
  **localStorage only**. There is no backend and no network calls.
- Photos are stored as base64 data URLs directly inside the History
  record — no file system or database involved.
- `services/storage.ts` wraps every localStorage read/write in safe
  fallbacks. If a write genuinely fails (storage full or unavailable),
  the app tells the user instead of pretending the save succeeded.

## Error Handling

- Camera permission denial and camera-unavailable errors are caught and
  shown as a friendly in-app message with a **Try Again** button.
- If a History record can't be persisted (e.g. storage is full), the Save
  dialog stays open and shows an explicit error instead of silently
  discarding the photo.
- A top-level React `ErrorBoundary` catches any unexpected render error
  app-wide and shows a recovery screen instead of a blank page.

## Known Device-Dependent Behavior

- **Flashlight (torch)** and **zoom** controls only appear when the
  connected camera and browser actually expose those capabilities via the
  MediaStream `getCapabilities()` API. This varies by browser/OS (e.g.
  iOS Safari does not currently expose torch control to web pages).
- The camera stream is acquired once per visit to a scan screen; leaving
  the page stops it, and retaking a photo does not re-request it.
