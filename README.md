# Capstone Project: GetFit!

![Header](docs/images/header.png)

Create your own workout plans whether for home training or training in the gym, with GetFit!

![WorkoutPlan](docs/images/workout-plans.png)

With GetFit! you always have your workout plans with you, no matter if you work out in the gym or at home, create your individual workout plan for every situation.

![Exercise](docs/images/exercises.png)

For newcomers GetFit! also offers a collection of exercises sorted by the 6 main muscle groups of the human body.

Plans are built from days and exercises with targets per set; the plan editor shows which muscles a day and the whole plan train, with hints on gaps and imbalances. The training diary logs every training per set (and per side for one-arm and one-leg exercises), including missed and moved days.

## Demo:

You can find the hosted version on Vercel: [Demo Version of Capstone Project](https://capstone-project-lake.vercel.app/)

**Important:** This demo is optimized for mobile screen.

## Tech Stack

- React 19
- React Router 7
- styled-components 6
- Vite 8
- Vitest 5 and React Testing Library
- ESLint
- Storybook 10
- JavaScript
- Own exercise library (97 exercises, 93 anatomically exact muscles, German and English)
- localStorage
- npm
- Vercel

## Project Setup

- Requires Node.js 22.12 or newer
- Clone this repository
- You don't need an API key
- Install all dependencies with `$ npm install`
- Run app in dev mode with `$ npm run dev` (or `$ npm start`)
- Server: [http://localhost:3000/](http://localhost:3000/)
- Run tests via `$ npm test` (watch mode: `$ npm run test:watch`)
- Check the code with `$ npm run lint`
- Build for production with `$ npm run build` (output in `build/`)
- Run Storybook with `$ npm run storybook`

### Browser tests before a release

`$ npm run test:browser` builds the app, serves it and runs two tests in a real Chrome (no extra packages, no real account; requests to Supabase are answered inside the browser):

- `scripts/navtest.mjs`: every navigation item on phone and desktop size, as guest and signed in, with time limits (first visit < 300 ms, repeated < 100 ms). `node scripts/navtest.mjs --cpu 4` simulates a phone CPU; then repeated visits may take up to 200 ms.
- `scripts/offlinetest.mjs`: a running training survives a reload, closing the tab and going offline (DevTools offline mode); changes made offline reach the account once, with their last state. A second build without backend checks the same for data kept only in the browser.

After `npm run build`:

- `$ npm run size` prints what a phone downloads at the start and the largest chunks loaded later; it fails when the start download is over 260 kB (gzip).
- `$ npm run test:security` checks build/ for secrets (service keys, private keys, non-`VITE_` values of the local env files) and opens every page with the headers of `vercel.json`; any Content-Security-Policy violation fails it. The access rules in `supabase/migrations` are checked with the unit tests (`src/lib/securityChecks.test.js`).

Options: `$ npm run test:browser -- --skip-nav` (only the offline test), `-- --port 4180` (first of two free ports). Chrome is found in its usual place or via the `CHROME` variable. The shared parts (Chrome, simulated session and Supabase) live in `scripts/lib/browserTest.mjs`.

## Languages

The app is available in English and German. Exercise names and descriptions come from the app's own exercise library in `src/data/` and exist in both languages. UI texts live in `src/i18n/translations.js`.

## Project Structure

```
src/
  assets/       images used by the app
  components/
    exercises/    exercise cards and muscle group navigation
    layout/       page layout and back-to-top button
    navigation/   bottom navigation and language switch
    planEditor/   plan editor: days, exercises, sets, exercise picker, muscle analysis
    ui/           small reusable building blocks (buttons, headers, …)
    workoutPlans/ display of saved workout plans
  data/         own exercise library: exercises, muscles, equipment, muscle groups
  hooks/        plans, training diary and plan drafts (localStorage)
  i18n/         translations and language context
  pages/        one component per route
  styles/       design tokens (colors, fonts, radii) and global styles
  utils/        pure functions: plan model, plan editing, exercise search, muscle analysis, training diary
  storage/      plan and diary stores (localStorage today, backend later)
  routes.js     all paths of the app
docs/           concept, muscle model, Kanban board (docs/kanban.md), UX specifications
docs/images/    screenshots for this README
scripts/        import of plan templates from the graphics package
`src/data/exerciseDetails.de.json` and `.en.json` are generated from `exerciseDetails.json`: after editing it run `node scripts/split_exercise_details.mjs` (the import script does it too; a unit test fails when they drift).
supabase/       prepared backend schema and setup guide (not set up yet)
design-handoff/ handoff package for the UI/UX design
```
