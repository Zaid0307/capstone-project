// Security check of the built app before the test phase (E146). Run after
// `npm run build`; needs Chrome, no extra packages, no real account.
// 1. Secrets: the files in build/ must not contain values that are not meant for
//    the browser: Supabase service keys, database passwords, deploy tokens, private
//    keys, and none of the non-VITE_ values of the local .env files (they are only
//    compared, never printed).
// 2. Headers: build/ is served with the headers from vercel.json (including the
//    Content-Security-Policy); the app is opened as guest and with a simulated
//    account (Supabase answered inside the browser), every page of the navigation
//    is visited, and any CSP violation fails the test.
// Usage: node scripts/securitytest.mjs [--port 4190] [--chrome <path>]
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import {
  ROOT,
  answerSupabase,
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
const PORT = Number(args.port ?? 4190);
const BUILD = join(ROOT, 'build');
const findings = [];

// ---- 1. secrets in the bundle -------------------------------------------------

function filesOf(folder) {
  return readdirSync(folder).flatMap(name => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesOf(path) : [path];
  });
}

// Non-VITE_ values from the local env files (these must never reach the browser).
function privateEnvValues() {
  return ['.env', '.env.local', '.env.production', '.env.production.local']
    .map(name => join(ROOT, name))
    .filter(existsSync)
    .flatMap(path =>
      readFileSync(path, 'utf8')
        .split(/\r?\n/)
        .map(line => /^\s*([A-Z0-9_]+)\s*=\s*"?([^"\r\n]*)"?\s*$/.exec(line))
        .filter(match => match && !match[1].startsWith('VITE_') && match[2].length >= 12)
        .map(match => ({ name: match[1], value: match[2] }))
    );
}

function jwtRoles(text) {
  return [...text.matchAll(/eyJ[\w-]+\.(eyJ[\w-]+)\.[\w-]+/g)].map(match => {
    try {
      return JSON.parse(Buffer.from(match[1], 'base64url').toString('utf8')).role ?? null;
    } catch {
      return null;
    }
  });
}

const PATTERNS = [
  [/service_role/, 'the word service_role'],
  [/sb_secret_[\w-]{10,}/, 'a Supabase secret key (sb_secret_…)'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'a private key'],
  [/SUPABASE_DB_PASSWORD|VERCEL_OIDC_TOKEN|SUPABASE_ACCESS_TOKEN/, 'the name of a private setting'],
];

const secrets = privateEnvValues();
for (const path of filesOf(BUILD).filter(file => /\.(js|html|css|json|webmanifest|map)$/.test(file))) {
  const text = readFileSync(path, 'utf8');
  const file = path.slice(ROOT.length + 1);
  for (const [pattern, what] of PATTERNS) if (pattern.test(text)) findings.push(`${file}: contains ${what}`);
  for (const role of jwtRoles(text)) if (role && role !== 'anon') findings.push(`${file}: contains a key with role "${role}"`);
  for (const { name, value } of secrets) if (text.includes(value)) findings.push(`${file}: contains the value of ${name}`);
}
console.log(`Secrets: ${filesOf(BUILD).length} files checked, ${secrets.length} private values compared.`);

// ---- 2. headers and CSP in the browser --------------------------------------

const vercel = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
const headersFor = path =>
  vercel.headers
    .filter(rule => new RegExp(`^${rule.source.replace('(.*)', '.*')}$`).test(path))
    .flatMap(rule => rule.headers);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4', '.webm': 'video/webm' };

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
  let file = normalize(join(BUILD, path));
  if (!file.startsWith(BUILD) || !existsSync(file) || statSync(file).isDirectory()) file = join(BUILD, 'index.html');
  for (const { key, value } of headersFor(path)) response.setHeader(key, value);
  response.setHeader('Content-Type', TYPES[extname(file)] ?? 'application/octet-stream');
  response.end(readFileSync(file));
});
await new Promise(done => server.listen(PORT, done));
const BASE = `http://localhost:${PORT}`;

const VIOLATIONS = `window.__cspViolations = [];
document.addEventListener('securitypolicyviolation', event => {
  window.__cspViolations.push(event.violatedDirective + ' ' + (event.blockedURI || 'inline'));
});`;

const { chrome, port } = await startChrome(findChrome(args.chrome));
const ref = supabaseRef();
const routes = ['/today', '/calendar', '/plans', '/analysis', '/exercises', '/settings', '/profile', '/account', '/help', '/privacy'];
try {
  for (const scenario of ['guest', 'account']) {
    const tab = await openTab(port);
    await tab.send('Runtime.enable');
    await tab.send('Page.enable');
    await tab.send('Page.addScriptToEvaluateOnNewDocument', { source: VIOLATIONS });
    const session = fakeSession();
    if (scenario === 'account' && ref) {
      await tab.send('Fetch.enable', { patterns: [{ urlPattern: `https://${ref}.supabase.co/*` }] });
      answerSupabase(tab, { plans: [], workouts: [] }, session);
    }
    await tab.send('Page.navigate', { url: `${BASE}/privacy` });
    await sleep(1500);
    await seedStorage(
      tab,
      scenario === 'guest' || !ref
        ? { continueWithoutAccount: true, language: 'de' }
        : { [`sb-${ref}-auth-token`]: session, [`syncedToAccount:${USER.id}`]: new Date().toISOString(), language: 'de' }
    );
    const seen = new Set();
    for (const route of routes) {
      await tab.send('Page.navigate', { url: `${BASE}${route}` });
      await sleep(2500);
      const violations = (await tab.evaluate('window.__cspViolations')) ?? [];
      for (const violation of violations) {
        const text = `${scenario} ${route}: CSP blocked ${violation}`;
        if (!seen.has(text)) findings.push(text);
        seen.add(text);
      }
    }
    if (tab.errors.length) console.log(`${scenario}: page errors: ${tab.errors.slice(0, 3).join(' | ')}`);
    await tab.close();
    console.log(`CSP ${scenario}: ${routes.length} pages visited.`);
  }
} finally {
  chrome.kill();
  server.close();
}

console.log(findings.length ? `\nFindings:\n- ${findings.join('\n- ')}\n\nResult: FAILED` : '\nResult: passed');
process.exit(findings.length ? 1 : 0);
