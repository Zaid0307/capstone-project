// Shared parts of the browser tests in scripts/ (navtest.mjs, offlinetest.mjs):
// Chrome via the DevTools protocol (no extra packages), a simulated signed-in
// session and answers to every Supabase request inside the browser, so no real
// account is needed and nothing is sent to Supabase.
import { registerHooks } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const ROOT = resolve(import.meta.dirname, '..', '..');

export const sleep = ms => new Promise(done => setTimeout(done, ms));

// Options as "--name value" pairs; a flag without value is 'true'.
export function parseArgs(argv = process.argv.slice(2)) {
  return Object.fromEntries(
    argv.reduce((pairs, arg, index, all) => {
      const next = all[index + 1];
      if (arg.startsWith('--')) pairs.push([arg.slice(2), next === undefined || next.startsWith('--') ? 'true' : next]);
      return pairs;
    }, [])
  );
}

export function findChrome(given) {
  return (
    given ??
    process.env.CHROME ??
    ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(
      path => existsSync(path)
    )
  );
}

// ---- the app's own modules in Node ------------------------------------------

// The app imports files without extension and JSON without attributes (Vite
// style); these hooks let Node load the same modules.
let hooksRegistered = false;
export function appModule(path) {
  if (!hooksRegistered) {
    hooksRegistered = true;
    registerHooks({
      resolve(specifier, context, next) {
        try {
          return next(specifier, context);
        } catch (error) {
          if (specifier.startsWith('.')) {
            for (const ending of ['.js', '.jsx', '/index.js']) {
              try {
                return next(specifier + ending, context);
              } catch {
                // try the next ending
              }
            }
          }
          throw error;
        }
      },
      load(url, context, next) {
        if (url.endsWith('.json')) {
          const source = readFileSync(new URL(url), 'utf8');
          return { format: 'module', source: `export default ${source};`, shortCircuit: true };
        }
        return next(url, context);
      },
    });
  }
  return import(pathToFileURL(join(ROOT, path)).href);
}

// ---- Chrome -------------------------------------------------------------------

export async function startChrome(chromePath) {
  if (!chromePath) throw new Error('Chrome not found; pass --chrome <path>.');
  const port = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(chromePath, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'getfit-browsertest-'))}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      await (await fetch(`http://127.0.0.1:${port}/json/version`)).json();
      return { chrome, port };
    } catch {
      await sleep(250);
    }
  }
  chrome.kill();
  throw new Error('Chrome did not start.');
}

// A new tab: send(method, params), evaluate(expression), on(event, handler),
// the uncaught page errors, close().
export async function openTab(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(done => ws.addEventListener('open', done, { once: true }));
  let id = 0;
  const pending = new Map();
  const handlers = new Map();
  const errors = [];
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      pending.get(message.id)(message);
      pending.delete(message.id);
    }
    if (message.method === 'Runtime.exceptionThrown') {
      errors.push(message.params.exceptionDetails.exception?.description?.split('\n')[0] ?? 'exception');
    }
    handlers.get(message.method)?.(message.params);
  });
  const send = (method, params = {}) =>
    new Promise(done => {
      id += 1;
      pending.set(id, done);
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evaluate = async expression =>
    (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  const close = async () => {
    ws.close();
    await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
  };
  return { send, evaluate, on: (method, handler) => handlers.set(method, handler), errors, close };
}

// ---- simulated Supabase -----------------------------------------------------

// The Supabase project the build talks to; only its public address is read.
export function supabaseRef() {
  const folder = join(ROOT, 'build', 'assets');
  if (!existsSync(folder)) return null;
  for (const name of readdirSync(folder).filter(file => file.endsWith('.js'))) {
    const match = /https:\/\/([a-z0-9]{20})\.supabase\.co/.exec(readFileSync(join(folder, name), 'utf8'));
    if (match) return match[1];
  }
  return null;
}

export const USER = { id: '00000000-0000-4000-8000-00000000test', email: 'navtest@example.com' };

export function fakeSession() {
  const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
  const expiresAt = Math.floor(Date.now() / 1000) + 24 * 3600;
  const token = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
    sub: USER.id,
    email: USER.email,
    role: 'authenticated',
    aud: 'authenticated',
    exp: expiresAt,
  })}.navtest`;
  const user = {
    id: USER.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: USER.email,
    app_metadata: { provider: 'email' },
    user_metadata: {},
    created_at: new Date().toISOString(),
  };
  return { access_token: token, token_type: 'bearer', expires_in: 86400, expires_at: expiresAt, refresh_token: 'navtest', user };
}

// Answers every request to the Supabase project inside the browser (Fetch
// interception) with `data` ({ plans, workouts }). Options:
// - keepWrites: inserts, updates and deletes of plans and workouts change `data`,
//   so a reload sees them (the server side of an offline test);
// - isUnreachable(): while true, every request fails like a lost connection.
export function answerSupabase(tab, data, session, { keepWrites = false, isUnreachable = () => false } = {}) {
  const json = (requestId, status, body) =>
    tab.send('Fetch.fulfillRequest', {
      requestId,
      responseCode: status,
      responseHeaders: [
        { name: 'Content-Type', value: 'application/json' },
        { name: 'Access-Control-Allow-Origin', value: '*' },
        { name: 'Access-Control-Allow-Headers', value: '*' },
        { name: 'Access-Control-Allow-Methods', value: 'GET,POST,PATCH,PUT,DELETE,OPTIONS' },
      ],
      body: Buffer.from(body === undefined ? '' : JSON.stringify(body)).toString('base64'),
    });
  const write = (table, method, url, postData) => {
    const list = data[table];
    const id = /^eq\.(.+)$/.exec(url.searchParams.get('id') ?? '')?.[1];
    if (method === 'POST') {
      const rows = [JSON.parse(postData ?? '[]')].flat();
      for (const row of rows) {
        if (list.some(item => item.id === row.id)) return { status: 409, body: { code: '23505', message: 'duplicate key value' } };
        list.push(row.data);
      }
      return { status: 201, body: [] };
    }
    if (method === 'PATCH' && id) {
      const changes = JSON.parse(postData ?? '{}');
      data[table] = list.map(item => (item.id === id && changes.data ? changes.data : item));
      return { status: 204 };
    }
    if (method === 'DELETE' && id) {
      data[table] = list.filter(item => item.id !== id);
      return { status: 204 };
    }
    return { status: 204 };
  };
  tab.on('Fetch.requestPaused', ({ requestId, request }) => {
    if (isUnreachable()) return tab.send('Fetch.failRequest', { requestId, errorReason: 'InternetDisconnected' });
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;
    const wantsObject = Object.entries(request.headers).some(
      ([name, value]) => name.toLowerCase() === 'accept' && value.includes('vnd.pgrst.object')
    );
    if (method === 'OPTIONS') return json(requestId, 204);
    if (path.startsWith('/auth/v1/user')) return json(requestId, 200, session.user);
    if (path.startsWith('/auth/v1/token')) return json(requestId, 200, session);
    if (path.startsWith('/auth/v1/')) return json(requestId, 204);
    if (path.startsWith('/storage/v1/')) {
      return method === 'GET'
        ? json(requestId, 400, { statusCode: '404', error: 'not_found', message: 'Object not found' })
        : json(requestId, 200, { Key: 'avatars/navtest' });
    }
    const table = ['plans', 'workouts'].find(name => path.endsWith(`/${name}`));
    if (method !== 'GET') {
      if (keepWrites && table) {
        const { status, body } = write(table, method, url, request.postData);
        return json(requestId, status, body);
      }
      return json(requestId, method === 'POST' ? 201 : 204, method === 'POST' ? [] : undefined);
    }
    if (table) return json(requestId, 200, data[table].map(item => ({ data: item })));
    if (path.endsWith('/profiles')) {
      const row = { language: 'de', figure: 'male', display_name: 'Navtest', theme: 'light', accent: 'blue', created_at: 't0', updated_at: 't1' };
      return json(requestId, 200, wantsObject ? row : [row]);
    }
    return json(requestId, 200, wantsObject ? {} : []);
  });
}

// Puts values into the browser storage of the app's origin (strings as they are,
// everything else as JSON), after clearing it.
export function seedStorage(tab, storage) {
  return tab.evaluate(
    `localStorage.clear(); ${Object.entries(storage)
      .map(([key, value]) => `localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(typeof value === 'string' ? value : JSON.stringify(value))});`)
      .join(' ')} true`
  );
}
