// Navigation flow test in a real browser (Chrome via the DevTools protocol, no
// extra packages). Clicks every navigation item several times, on a phone-sized
// and a desktop window, once as a guest and once signed in, and measures:
// - the time from the click until the new page content is there,
// - the long tasks (PerformanceObserver "longtask") during that time.
// Limits: first visit of a page < 300 ms, repeated visits < 100 ms (< 200 ms
// with --cpu 4); otherwise
// the script exits with code 1.
//
// "Signed in" is simulated: a made-up session is put into the browser storage
// and every request to the Supabase project is answered inside the browser with
// generated test data (Fetch interception). No real account, nothing is sent to
// Supabase, no keys are needed.
//
// Usage (from the project folder):
//   npm run build && npm run preview      (in a second terminal; port 4173)
//   node scripts/navtest.mjs [--base http://localhost:4173] [--chrome <chrome.exe>]
//        [--workouts 600] [--cpu 1] [--rounds 3] [--only guest|account] [--shots <folder>]
//        [--css "<rules>"]          extra CSS for experiments, e.g. "*{backdrop-filter:none!important}"
//        [--profile <nav label>]   prints the functions that took the most time
//        [--profile-round 1]       when that item was opened in that round (0 = first)
import { writeFileSync } from 'node:fs';
import {
  answerSupabase,
  appModule,
  fakeSession,
  findChrome,
  openTab,
  parseArgs,
  sleep,
  startChrome,
  supabaseRef,
  USER,
} from './lib/browserTest.mjs';

// ---- options --------------------------------------------------------------

const args = parseArgs();
const BASE = (args.base ?? 'http://localhost:4173').replace(/\/$/, '');
const CHROME = findChrome(args.chrome);
const WORKOUT_COUNT = Number(args.workouts ?? 600);
const CPU_RATE = Number(args.cpu ?? 1);
const ROUNDS = Number(args.rounds ?? 3);
const LIMIT_FIRST = 300;
// Repeated visits: 100 ms on a normal CPU; with --cpu > 1 (phone-like) 200 ms,
// because building any page already costs about that much there (agreed 29.11.).
const LIMIT_REPEAT = CPU_RATE > 1 ? 200 : 100;

// ---- test data from the app's own code ------------------------------------

const { PLAN_TEMPLATES, templateToPlan } = await appModule('src/data/planTemplates.js');
const { createWorkoutFromPlan, toDateKey } = await appModule('src/utils/workoutLog.js');

function testData(workoutCount) {
  const plans = PLAN_TEMPLATES.slice(0, 6).map(template => templateToPlan(template, 'de'));
  const workouts = [];
  const today = new Date();
  for (let index = 0; index < workoutCount; index += 1) {
    const plan = plans[index % plans.length];
    const days = plan.days.filter(day => day.entries?.length);
    if (!days.length) continue;
    const day = days[index % days.length];
    const date = new Date(today);
    date.setDate(today.getDate() - Math.floor(index * 1.2) - 1);
    const workout = createWorkoutFromPlan(plan, day, toDateKey(date));
    const stamp = date.toISOString();
    workout.startedAt = stamp;
    workout.finishedAt = stamp;
    workout.exercises.forEach((exercise, exerciseIndex) =>
      exercise.sets.forEach((set, setIndex) => {
        const values = { weight: 20 + ((index + exerciseIndex * 7) % 60), reps: 8 + ((index + setIndex) % 5), seconds: null };
        if (set.sides) Object.assign(set.sides, { left: { ...values }, right: { ...values } });
        else Object.assign(set, values);
        set.completedAt = stamp;
      })
    );
    workouts.push(workout);
  }
  return { plans, workouts };
}

// Chrome, the tab and the simulated Supabase come from ./lib/browserTest.mjs.

// Self time per function (bundle names are minified; file and line help).
function printProfile(profile) {
  const byId = new Map(profile.nodes.map(node => [node.id, node]));
  const self = new Map();
  const times = profile.timeDeltas;
  profile.samples.forEach((nodeId, index) => {
    const { functionName, url, lineNumber, columnNumber } = byId.get(nodeId).callFrame;
    const key = `${functionName || '(anonymous)'} ${url.split('/').pop()}:${lineNumber + 1}:${columnNumber + 1}`;
    self.set(key, (self.get(key) ?? 0) + (times[index] ?? 0) / 1000);
  });
  console.log(`  profile of "${args.profile}" (self time):`);
  [...self.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .forEach(([key, ms]) => console.log(`    ${ms.toFixed(1).padStart(7)} ms  ${key}`));
}

// ---- one run ----------------------------------------------------------------

const LONG_TASKS = `window.__longTasks = [];
new PerformanceObserver(list => {
  for (const entry of list.getEntries()) window.__longTasks.push([entry.startTime, entry.duration]);
}).observe({ type: 'longtask', buffered: true });`;

async function run(port, { scenario, viewport, data, ref }) {
  const tab = await openTab(port);
  await tab.send('Runtime.enable');
  await tab.send('Page.enable');
  const isMobile = viewport === 'mobile';
  await tab.send('Emulation.setDeviceMetricsOverride', {
    width: isMobile ? 390 : 1280,
    height: isMobile ? 844 : 800,
    deviceScaleFactor: isMobile ? 2 : 1,
    mobile: isMobile,
  });
  if (CPU_RATE > 1) await tab.send('Emulation.setCPUThrottlingRate', { rate: CPU_RATE });
  await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: LONG_TASKS });
  if (args.css) {
    const css = JSON.stringify(args.css);
    await tab.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `document.addEventListener('DOMContentLoaded', () => { const style = document.createElement('style'); style.textContent = ${css}; document.head.append(style); });`,
    });
  }

  const session = fakeSession();
  if (scenario === 'account' && ref) {
    await tab.send('Fetch.enable', { patterns: [{ urlPattern: `https://${ref}.supabase.co/*` }] });
    answerSupabase(tab, data, session);
  }

  // Seed the browser storage on the app's origin, then load the start page.
  await tab.send('Page.navigate', { url: `${BASE}/privacy` });
  await sleep(1500);
  const storage = { language: 'de' };
  if (scenario === 'guest') {
    storage.continueWithoutAccount = true;
    storage.workoutPlans = data.plans;
  } else if (ref) {
    storage[`sb-${ref}-auth-token`] = session;
    storage[`syncedToAccount:${USER.id}`] = new Date().toISOString();
  } else {
    // Build without backend: everything runs locally, like an account.
    storage.workoutPlans = data.plans;
    storage.workoutLog = data.workouts;
  }
  await tab.evaluate(
    `localStorage.clear(); ${Object.entries(storage)
      .map(([key, value]) => `localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(typeof value === 'string' ? value : JSON.stringify(value))});`)
      .join(' ')} true`
  );
  // Start on a page outside the navigation, so every item is a real change.
  await tab.send('Page.navigate', { url: `${BASE}/settings` });
  await sleep(4000);

  const selector = 'nav a[href]';
  const labels = await tab.evaluate(
    `[...document.querySelectorAll(${JSON.stringify(selector)})].filter(a => a.offsetParent).map(a => a.textContent.trim())`
  );
  const results = [];
  for (let round = 0; round < ROUNDS; round += 1) {
    for (let index = 0; index < (labels?.length ?? 0); index += 1) {
      const profiling = args.profile && round === Number(args['profile-round'] ?? 1) && labels[index] === args.profile;
      let metricsBefore = null;
      if (profiling) {
        await tab.send('Performance.enable');
        metricsBefore = (await tab.send('Performance.getMetrics')).result.metrics;
        await tab.send('Profiler.enable');
        await tab.send('Profiler.setSamplingInterval', { interval: 200 });
        await tab.send('Profiler.start');
      }
      const result = await tab.evaluate(`(async () => {
        const link = [...document.querySelectorAll(${JSON.stringify(selector)})].filter(a => a.offsetParent)[${index}];
        if (!link) return null;
        const text = () => (document.querySelector('main')?.textContent || '').slice(0, 300);
        const before = text();
        const t0 = performance.now();
        link.click();
        let changed = -1;
        for (let k = 0; k < 400; k++) {
          await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
          const now = text();
          if (now !== before && !/^Wird geladen|^Loading/.test(now)) { changed = performance.now() - t0; break; }
        }
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const end = performance.now();
        const tasks = window.__longTasks.filter(([start, duration]) => start + duration >= t0 && start <= end);
        return {
          label: link.textContent.trim(),
          ms: Math.round(changed),
          longTasks: tasks.length,
          longestTask: Math.round(Math.max(0, ...tasks.map(([, duration]) => duration))),
        };
      })()`);
      if (result) results.push({ ...result, round });
      if (profiling) {
        printProfile((await tab.send('Profiler.stop')).result.profile);
        const after = (await tab.send('Performance.getMetrics')).result.metrics;
        const delta = name =>
          ((after.find(m => m.name === name)?.value ?? 0) - (metricsBefore.find(m => m.name === name)?.value ?? 0)) * 1000;
        console.log(
          `  browser work: script ${delta('ScriptDuration').toFixed(0)} ms, style ${delta('RecalcStyleDuration').toFixed(0)} ms, ` +
            `layout ${delta('LayoutDuration').toFixed(0)} ms, tasks ${delta('TaskDuration').toFixed(0)} ms, ` +
            `DOM nodes ${after.find(m => m.name === 'Nodes')?.value}`
        );
      }
      await sleep(300);
    }
  }
  if (args.shots) {
    const shot = await tab.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(`${args.shots}/` +  `navtest-${scenario}-${viewport}.png`, Buffer.from(shot.result.data, 'base64'));
  }
  const errors = [...tab.errors];
  await tab.close();
  return { labels, results, errors };
}

// ---- main -------------------------------------------------------------------

const ref = supabaseRef();
const data = testData(WORKOUT_COUNT);
const { chrome, port } = await startChrome(CHROME);
const scenarios = ['guest', 'account'].filter(name => !args.only || args.only === name);
let failed = false;
try {
  console.log(
    `GetFit! navigation test · ${BASE} · ${data.plans.length} plans, ${data.workouts.length} workouts · CPU x${CPU_RATE} · ` +
      (ref ? 'account simulated via Supabase interception' : 'build without backend: account runs locally')
  );
  for (const scenario of scenarios) {
    if (scenario === 'guest' && !ref) {
      console.log('guest: skipped (build without backend has no guest mode)');
      continue;
    }
    for (const viewport of ['mobile', 'desktop']) {
      const { labels, results, errors } = await run(port, { scenario, viewport, data, ref });
      console.log(`\n${scenario} · ${viewport} · ${labels?.length ?? 0} items: ${(labels ?? []).join(', ')}`);
      if (!results.length) {
        console.log('  FAIL no navigation found');
        failed = true;
      }
      for (const result of results) {
        const limit = result.round === 0 ? LIMIT_FIRST : LIMIT_REPEAT;
        const ok = result.ms >= 0 && result.ms < limit;
        if (!ok) failed = true;
        console.log(
          `  ${ok ? 'ok  ' : 'FAIL'} round ${result.round + 1} ${result.label.padEnd(12)} ${String(result.ms).padStart(5)} ms` +
            ` (limit ${limit}) · long tasks ${result.longTasks}, longest ${result.longestTask} ms`
        );
      }
      if (errors.length) console.log(`  errors: ${errors.slice(0, 5).join(' | ')}`);
    }
  }
} finally {
  chrome.kill();
}
console.log(failed ? '\nResult: FAILED' : '\nResult: passed');
process.exit(failed ? 1 : 0);
