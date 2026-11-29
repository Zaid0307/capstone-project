// Security checks before the test phase (E146), run with the unit tests.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkAccessRules, readMigrations } from '../../scripts/lib/rlsCheck.mjs';

const ROOT = process.cwd();

describe('access rules in supabase/migrations', () => {
  const result = checkAccessRules(readMigrations(join(ROOT, 'supabase', 'migrations')));

  it('protects every table, function and storage folder', () => {
    expect(result.findings).toEqual([]);
    expect(result.tables).toEqual(expect.arrayContaining(['profiles', 'consents', 'plans', 'workouts', 'shared_plans']));
    expect(result.storagePolicies).toBeGreaterThanOrEqual(4);
  });

  it('notices a table without row level security and an open policy', () => {
    const broken = checkAccessRules([
      {
        name: '9999_test.sql',
        sql: `create table public.notes (id uuid primary key);
create policy "Anyone reads notes" on public.notes for select using (true);
create or replace function public.leak() returns void language sql security definer as $$ select 1; $$;`,
      },
    ]);
    expect(broken.findings).toEqual([
      '9999_test.sql: table public.notes has no row level security',
      '9999_test.sql: policy "anyone reads notes" on public.notes is not bound to auth.uid()',
      '9999_test.sql: policy "anyone reads notes" is open to everyone',
      '9999_test.sql: security definer function public.leak does not fix its search_path',
      '9999_test.sql: security definer function public.leak is still executable by public/anon',
    ]);
  });
});

describe('vercel.json headers', () => {
  const config = JSON.parse(readFileSync(join(ROOT, 'vercel.json'), 'utf8'));
  const headers = Object.fromEntries(
    config.headers.find(rule => rule.source === '/(.*)').headers.map(({ key, value }) => [key.toLowerCase(), value])
  );

  it('sets the protective headers for every page', () => {
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['permissions-policy']).toContain('camera=()');
  });

  it('has a content security policy that still allows Supabase and Google Fonts', () => {
    const csp = headers['content-security-policy'];
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toMatch(/connect-src [^;]*https:\/\/\*\.supabase\.co[^;]*wss:\/\/\*\.supabase\.co/);
    expect(csp).toMatch(/style-src [^;]*https:\/\/fonts\.googleapis\.com/);
    expect(csp).toMatch(/font-src [^;]*https:\/\/fonts\.gstatic\.com/);
  });
});
