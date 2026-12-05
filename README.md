# The Strength Edit

A calm, minimal full-body workout app. Built with React + Tailwind CSS (v4) and Vite,
designed to be saved to an iPhone home screen.

## Run it

```bash
npm install
npm run dev        # app at http://localhost:5173
npm run build      # production build in /dist
```

## Add to your iPhone

Open the site in **Safari** → Share → **Add to Home Screen**. It opens full-screen like a
native app. Choose the icon first in **Settings → Home screen icon**.

## Theming

All design tokens — colors (light + dark), fonts, spacing, control height, radius, borders,
shadows and the default app icon — live in [`theme.config.json`](theme.config.json).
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
  logos/logos.js         the 3 home-screen logo options
scripts/generate-icons.mjs  logos → PNG (`npm run icons`)
vite-plugins/pwa.js      manifest + home-screen tags from theme.config.json
```

## Alignment rule

Every input, button, stepper and segmented control uses the shared `h-control` height
(`spacing.controlHeight` in the theme), so anything on the same row lines up.
