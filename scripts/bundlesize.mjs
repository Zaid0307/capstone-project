// Size table of the build (run after `npm run build`): what a phone downloads at
// the start (index.html script + modulepreload links) and the largest chunks that
// load later. Fails (exit code 1) when the start download is over the limit.
// Usage: node scripts/bundlesize.mjs [--limit-kb 260]   (limit on the gzip size)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const root = resolve(import.meta.dirname, '..', 'build');
const limitIndex = process.argv.indexOf('--limit-kb');
const LIMIT_KB = limitIndex > 0 ? Number(process.argv[limitIndex + 1]) : 260; // 240 until E145; V10 glass and motion (E153–E161) added about 20 kB gzip

const html = readFileSync(join(root, 'index.html'), 'utf8');
const startFiles = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map(match => match[1]);
const size = file => {
  const bytes = readFileSync(join(root, file));
  return { file, raw: bytes.length, gzip: gzipSync(bytes).length };
};
const kb = bytes => (bytes / 1024).toFixed(1).padStart(8);

const start = startFiles.map(size);
const all = readdirSync(join(root, 'assets'))
  .filter(name => name.endsWith('.js') && statSync(join(root, 'assets', name)).isFile())
  .map(name => size(`assets/${name}`));
const later = all.filter(item => !startFiles.includes(item.file)).sort((a, b) => b.raw - a.raw);

const total = list => list.reduce((sum, item) => ({ raw: sum.raw + item.raw, gzip: sum.gzip + item.gzip }), { raw: 0, gzip: 0 });
const row = item => `  ${kb(item.raw)} kB ${kb(item.gzip)} kB gzip  ${item.file}`;

console.log('Start download (index.html):');
start.sort((a, b) => b.raw - a.raw).forEach(item => console.log(row(item)));
const startTotal = total(start);
console.log(`  ${kb(startTotal.raw)} kB ${kb(startTotal.gzip)} kB gzip  TOTAL (limit ${LIMIT_KB} kB gzip)`);
console.log('\nLargest chunks loaded on demand:');
later.slice(0, 10).forEach(item => console.log(row(item)));
const ok = startTotal.gzip / 1024 <= LIMIT_KB;
console.log(ok ? '\nResult: passed' : '\nResult: start download over the limit');
process.exit(ok ? 0 : 1);
