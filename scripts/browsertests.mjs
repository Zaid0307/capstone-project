// Runs the browser tests before a release (E106): builds the app, serves it and
// runs navtest.mjs (navigation timing) and offlinetest.mjs (reload and offline,
// signed in), then builds a version without backend and runs the local part of
// offlinetest.mjs. Exits with 1 when any test fails.
//
// Usage: npm run test:browser [-- --skip-nav] [-- --port 4180]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs, ROOT, sleep } from './lib/browserTest.mjs';

const args = parseArgs();
const PORT = Number(args.port ?? 4180);
const isWindows = process.platform === 'win32';
const npx = isWindows ? 'npx.cmd' : 'npx';

// Runs a command and resolves with its exit code; output goes to this console.
function run(command, commandArgs, { env = {} } = {}) {
  return new Promise(done => {
    const child = spawn(command, commandArgs, {
      cwd: ROOT,
      env: { ...process.env, ...env },
      stdio: 'inherit',
      shell: isWindows && command.endsWith('.cmd'),
    });
    child.on('exit', code => done(code ?? 1));
  });
}

// Starts `vite preview` for a build folder and waits until it answers.
async function preview(outDir, port) {
  const server = spawn(npx, ['vite', 'preview', '--outDir', outDir, '--port', String(port), '--strictPort'], {
    cwd: ROOT,
    stdio: 'ignore',
    shell: isWindows,
  });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      if ((await fetch(`http://localhost:${port}/`)).ok) return server;
    } catch {
      await sleep(250);
    }
  }
  server.kill();
  throw new Error(`The preview on port ${port} did not start.`);
}

// On Windows the preview runs below a shell; end the whole process tree.
function stop(server) {
  if (isWindows) spawn('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' });
  else server.kill();
}

const results = [];
const localDir = mkdtempSync(join(tmpdir(), 'getfit-local-build-'));
try {
  // 1. The real build (with the backend address of .env.local / the environment).
  if ((await run(npx, ['vite', 'build'])) !== 0) throw new Error('Build failed.');
  let server = await preview('build', PORT);
  const base = `http://localhost:${PORT}`;
  try {
    if (!args['skip-nav']) results.push(['navigation (navtest)', await run('node', ['scripts/navtest.mjs', '--base', base])]);
    results.push(['reload and offline, account (offlinetest)', await run('node', ['scripts/offlinetest.mjs', '--base', base])]);
  } finally {
    stop(server);
  }

  // 2. A build without backend: everything stays in the browser.
  const blank = { VITE_SUPABASE_URL: ' ', VITE_SUPABASE_ANON_KEY: ' ' };
  if ((await run(npx, ['vite', 'build', '--outDir', localDir, '--emptyOutDir'], { env: blank })) !== 0) {
    throw new Error('Build without backend failed.');
  }
  server = await preview(localDir, PORT + 1);
  try {
    results.push([
      'reload, local (offlinetest --local)',
      await run('node', ['scripts/offlinetest.mjs', '--base', `http://localhost:${PORT + 1}`, '--local']),
    ]);
  } finally {
    stop(server);
  }
} catch (error) {
  console.error(`\n${error.message}`);
  results.push(['setup', 1]);
} finally {
  rmSync(localDir, { recursive: true, force: true });
}

console.log('\nBrowser tests:');
for (const [name, code] of results) console.log(`  ${code === 0 ? 'ok  ' : 'FAIL'} ${name}`);
const failed = results.some(([, code]) => code !== 0);
console.log(failed ? 'Result: FAILED' : 'Result: passed');
process.exit(failed ? 1 : 0);
