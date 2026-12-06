// Reload and offline test of a running training in a real browser (E103).
// Chrome via the DevTools protocol, the simulated session and Supabase answers
// of ./lib/browserTest.mjs (shared with navtest.mjs); nothing is sent to Supabase.
//
// Local (browser storage; a build without backend, --local):
//   start a training, enter kg and reps, reload the page, then close the tab and
//   open the app in a new one: the training comes back unchanged each time.
// Account (simulated Supabase that keeps what is written):
//   start a training online, go offline (DevTools offline mode), enter a set,
//   reload while Supabase is still unreachable: the training comes back from the
//   browser copy; online again, the waiting change is sent once and the server
//   has the last state.
//
// Usage (from the project folder):
//   npm run build && npx vite preview --port 5176     (second terminal)
//   node scripts/offlinetest.mjs [--base http://localhost:5176] [--chrome <chrome.exe>]
//        [--only local|account]
//   --local: the served build has no backend (built without VITE_SUPABASE_*);
//            then the local scenario runs. With a backend, guests cannot train,
//            so only the account scenario runs.
import {
  answerSupabase,
  appModule,
  fakeSession,
  findChrome,
  openTab,
  parseArgs,
  seedStorage,
  sleep,
  startChrome,
  supabaseRef,
  USER,
} from './lib/browserTest.mjs';

const args = parseArgs();
const BASE = (args.base ?? 'http://localhost:5176').replace(/\/$/, '');
const CHROME = findChrome(args.chrome);

const { templateById, templateToPlan } = await appModule('src/data/planTemplates.js');
// As a rotation, so the today page offers the next training on every weekday.
const plan = {
  ...templateToPlan(templateById('hypertrophy_fullbody_3'), 'de'),
  schedule: { type: 'rotation', daysPerWeek: 3 },
};

// ---- small steps in the page ----------------------------------------------------

// Waits until the condition (an expression run in the page) is true.
async function waitFor(tab, expression, timeout = 8000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (await tab.evaluate(`Boolean(${expression})`)) return true;
    await sleep(100);
  }
  return false;
}

// Text on the page, ignoring case (buttons may be set in capitals; innerText follows that).
const waitForText = (tab, text, timeout = 8000) =>
  waitFor(tab, `document.body.innerText.toLowerCase().includes(${JSON.stringify(text.toLowerCase())})`, timeout);

// An element whose accessible name (aria-label) contains the text.
const labelQuery = label => `[...document.querySelectorAll('[aria-label]')].find(el => el.getAttribute('aria-label').includes(${JSON.stringify(label)}))`;
const waitForLabel = (tab, label, timeout = 8000) => waitFor(tab, labelQuery(label), timeout);

// Clicks the visible button or link whose text starts with the text (ignoring case).
async function clickText(tab, text) {
  return tab.evaluate(`(() => {
    const wanted = ${JSON.stringify(text.toLowerCase())};
    const el = [...document.querySelectorAll('button, a')].find(item => item.offsetParent && item.textContent.trim().toLowerCase().startsWith(wanted));
    if (!el) return false;
    el.click();
    return true;
  })()`);
}

// Sets a big number of the training page (V10): taps the number (aria-label
// "<field>: <value>"), types into the field that opens and leaves it; done when
// the number shows the new value again.
async function setNumber(tab, field, value) {
  if (!(await waitFor(tab, `document.querySelector('button[aria-label^=${JSON.stringify(field + ':')}]')`))) return false;
  await tab.evaluate(`document.querySelector('button[aria-label^=${JSON.stringify(field + ':')}]').click(); true`);
  if (!(await waitFor(tab, `document.querySelector('input[aria-label=${JSON.stringify(field)}]')`))) return false;
  await tab.evaluate(`(() => { const el = document.querySelector('input[aria-label=${JSON.stringify(field)}]'); el.focus(); el.select(); })()`);
  await tab.send('Input.insertText', { text: String(value) });
  await tab.evaluate(`document.querySelector('input[aria-label=${JSON.stringify(field)}]')?.blur(); true`);
  return waitFor(tab, `document.querySelector('button[aria-label=${JSON.stringify(`${field}: ${value}`)}]')`);
}
// German labels of the app (the tests seed language 'de').
const KG = 'Gewicht in Kilogramm';
const REPS = 'Wiederholungen';
const SET_ROW = 'Satz 1 · 8 Wiederholungen';

const firstSetOf = workout => workout?.exercises?.[0]?.sets?.[0] ?? null;
const readJson = (tab, key) => tab.evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}) || 'null')`);

async function prepare(port, storage, intercept) {
  const tab = await openTab(port);
  await tab.send('Runtime.enable');
  await tab.send('Page.enable');
  await tab.send('Network.enable');
  await tab.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  if (intercept) await intercept(tab);
  await tab.send('Page.navigate', { url: `${BASE}/privacy` });
  await sleep(1500);
  await seedStorage(tab, storage);
  return tab;
}

// Starts the planned training from the today page and enters set 1: 60 kg × 8.
async function startAndLog(tab, checks) {
  await tab.send('Page.navigate', { url: `${BASE}/today` });
  checks.push(['today page with "Training starten"', await waitForText(tab, 'Training starten')]);
  await clickText(tab, 'Training starten');
  checks.push(['training page open', await waitForLabel(tab, `${KG}:`)]);
  checks.push(['kg entered', await setNumber(tab, KG, 60)]);
  checks.push(['reps entered', await setNumber(tab, REPS, 8)]);
  await waitFor(tab, "JSON.parse(localStorage.getItem('workoutLog') || 'null')?.[0]?.exercises?.[0]?.sets?.[0]?.reps === 8");
}

// ---- scenarios ------------------------------------------------------------------

async function local(port) {
  const checks = [];
  const storage = { language: 'de', workoutPlans: [plan], onboardingDone: true };
  let tab = await prepare(port, storage);
  await startAndLog(tab, checks);

  const stored = await readJson(tab, 'workoutLog');
  checks.push(['saved in the browser: 60 kg × 8', firstSetOf(stored?.[0])?.weight === 60 && firstSetOf(stored?.[0])?.reps === 8]);
  const workoutId = stored?.[0]?.id;

  await tab.send('Page.reload');
  checks.push(['after reload: the set is shown', await waitForLabel(tab, SET_ROW)]);
  checks.push(['after reload: still running', await waitForLabel(tab, `${KG}:`)]);

  // Close the tab and open the app again (same browser, same storage).
  const errors = [...tab.errors];
  await tab.close();
  tab = await openTab(port);
  await tab.send('Runtime.enable');
  await tab.send('Page.enable');
  await tab.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await tab.send('Page.navigate', { url: `${BASE}/today` });
  checks.push(['new tab: "Training läuft" on today', await waitForText(tab, 'Training läuft')]);
  await tab.send('Page.navigate', { url: `${BASE}/diary/${workoutId}` });
  checks.push(['new tab: the set is still there', await waitForLabel(tab, SET_ROW)]);
  const again = await readJson(tab, 'workoutLog');
  checks.push(['still one training, not finished', again?.length === 1 && !again[0].finishedAt]);
  errors.push(...tab.errors);
  await tab.close();
  return { checks, errors };
}

async function account(port, ref) {
  const checks = [];
  const data = { plans: [plan], workouts: [] };
  const session = fakeSession();
  let unreachable = false;
  const intercept = async tab => {
    await tab.send('Fetch.enable', { patterns: [{ urlPattern: `https://${ref}.supabase.co/*` }] });
    answerSupabase(tab, data, session, { keepWrites: true, isUnreachable: () => unreachable });
  };
  const storage = {
    language: 'de',
    onboardingDone: true,
    [`sb-${ref}-auth-token`]: session,
    [`syncedToAccount:${USER.id}`]: new Date().toISOString(),
  };
  const tab = await prepare(port, storage, intercept);

  // Online: the training reaches the server when it starts.
  await tab.send('Page.navigate', { url: `${BASE}/today` });
  checks.push(['today page with "Training starten"', await waitForText(tab, 'Training starten', 12000)]);
  await clickText(tab, 'Training starten');
  checks.push(['training page open', await waitForLabel(tab, `${KG}:`)]);
  for (let attempt = 0; attempt < 40 && data.workouts.length !== 1; attempt += 1) await sleep(100);
  checks.push(['server has the new training', data.workouts.length === 1]);

  // Offline: DevTools offline mode, and Supabase does not answer.
  unreachable = true;
  await tab.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  checks.push(['kg entered offline', await setNumber(tab, KG, 60)]);
  checks.push(['reps entered offline', await setNumber(tab, REPS, 8)]);
  await waitFor(tab, `JSON.parse(localStorage.getItem('pendingChanges:workouts:${USER.id}') || 'null')?.length === 1`);
  const queued = await readJson(tab, `pendingChanges:workouts:${USER.id}`);
  checks.push(['change waits in the queue', Array.isArray(queued) && queued.length === 1]);
  checks.push(['server still has the old state', firstSetOf(data.workouts[0])?.reps == null]);

  // Reload: the page itself loads again, Supabase is still unreachable.
  await tab.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await tab.send('Page.reload');
  checks.push(['after reload offline: the set is shown', await waitForLabel(tab, SET_ROW, 12000)]);

  // Online again: the queue is sent once, the server has the last state.
  unreachable = false;
  await tab.evaluate(`window.dispatchEvent(new Event('online')); true`);
  let synced = false;
  for (let attempt = 0; attempt < 40 && !synced; attempt += 1) {
    await sleep(250);
    synced = firstSetOf(data.workouts[0])?.reps === 8;
  }
  checks.push(['online again: server has 60 kg × 8', synced && firstSetOf(data.workouts[0])?.weight === 60]);
  checks.push(['exactly one training on the server', data.workouts.length === 1]);
  checks.push(['queue is empty', (await readJson(tab, `pendingChanges:workouts:${USER.id}`)) === null]);
  const errors = [...tab.errors];
  await tab.close();
  return { checks, errors };
}

// ---- main -----------------------------------------------------------------------

const ref = args.local ? null : supabaseRef();
const { chrome, port } = await startChrome(CHROME);
let failed = false;
try {
  console.log(`GetFit! reload and offline test · ${BASE} · ${ref ? 'account simulated via Supabase interception' : 'build without backend'}`);
  const scenarios = { local, account };
  for (const [name, run] of Object.entries(scenarios)) {
    if (args.only && args.only !== name) continue;
    if (name === 'account' && !ref) {
      console.log('\naccount: skipped (build without backend)');
      continue;
    }
    if (name === 'local' && ref) {
      console.log('\nlocal: skipped (build with backend; run with --local against a build without it)');
      continue;
    }
    const { checks, errors } = await run(port, ref);
    console.log(`\n${name}`);
    for (const [label, ok] of checks) {
      if (!ok) failed = true;
      console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}`);
    }
    if (errors.length) console.log(`  page errors: ${errors.slice(0, 5).join(' | ')}`);
  }
} finally {
  chrome.kill();
}
console.log(failed ? '\nResult: FAILED' : '\nResult: passed');
process.exit(failed ? 1 : 0);
