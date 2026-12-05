# Ascent

A calm, minimal full-body workout app — live at **https://ascent-workout.netlify.app**.

Built with React + Tailwind CSS (v4) and Vite,
designed to be saved to an iPhone home screen.

## Run it

```bash
npm install
npm run dev        # app at http://localhost:5173
npm run build      # production build in /dist
```

## Add to your iPhone

Open the site in **Safari** → Share → **Add to Home Screen**. It opens full-screen like a
native app.

## Sync (Netlify Database)

Workouts, exercises, settings and every completed workout (with the weight used per
exercise) are stored in Netlify Database and synced across devices.

- The app is locked by a passcode stored **only** in the `APP_PASSCODE` environment
  variable on Netlify (never in this repo). Change it in Netlify → Project configuration →
  Environment variables; that signs out every device.
- Each device keeps a local copy, so the app works offline; changes queue up and send
  when the server is reachable (`src/lib/api.js`, `src/store/useSync.js`).
- API: `netlify/functions/api.mjs` (`/api/login`, `/api/data`, `/api/workouts`,
  `/api/settings`, `/api/sessions`).
- Schema: `netlify/database/migrations/` — applied automatically on deploy. Add a new
  numbered folder for schema changes; never edit an applied one.
- Local: `npm run dev` runs the functions and a local database (via `@netlify/vite-plugin`).
  Apply migrations locally with `netlify database migrations apply`.

## Theming

All design tokens — colors, fonts, spacing, control height, radius, borders and
shadows — live in [`theme.config.json`](theme.config.json).
Edit it by hand, or use the local theme dashboard (`/theme-dashboard/` while `npm run dev`
is running — it's git-ignored, so it only exists on your machine).

## Project map

```
theme.config.json        design tokens (edit me)
src/
  main.jsx               boots theme + app
  App.jsx                routes
  index.css              maps tokens → Tailwind (bg-primary, h-control, rounded-md, …)
  theme/themeVars.js     theme.config.json → CSS variables
  store/StoreContext.jsx workouts, sessions, history, settings (localStorage)
  data/defaultWorkouts.js the 5 default full-body workouts
  lib/                   router + helpers
  components/ui/         Button, Input, Stepper, Card, SegmentedControl, …
  components/            TabBar, WorkoutRow, ExerciseEditor, …
  screens/               Home, Workouts, WorkoutDetail, WorkoutEdit, Session, Progress, Settings
  logos/logos.js         the Ascent app icon (SVG)
scripts/generate-icons.mjs  icon → PNG (`npm run icons`)
vite-plugins/pwa.js      manifest + home-screen tags from theme.config.json
```

## Workouts

- Each exercise uses one of two formats: **3 × 12** or **3 × 8**, and one weight for every set.
- **Cycle** (per workout): one set of each exercise, then back to the top — three cycles.
- **Rest timer** (Settings): optional countdown card between sets.

## Alignment rule

Every input, button, stepper and segmented control uses the shared `h-control` height
(`spacing.controlHeight` in the theme), so anything on the same row lines up.
