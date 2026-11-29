// Static check of the access rules in supabase/migrations (E146). Without a local
// database (no Docker here) the SQL is read as text and checked against the
// rules the app relies on:
// - every table in "public" has row level security switched on,
// - every table has at least one policy, and every policy is bound to the
//   signed-in user (auth.uid()) – no policy is open to everyone,
// - functions with "security definer" fix their search_path, and those callable
//   by clients are taken away from public/anon,
// - storage buckets are private and their policies check the user's own folder.
// Returns a list of findings (empty = all good).
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const statementsOf = sql =>
  sql
    .replace(/--[^\n]*/g, '')
    .split(/;\s*(?:\n|$)/)
    .map(statement => statement.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

export function readMigrations(folder) {
  return readdirSync(folder)
    .filter(name => name.endsWith('.sql'))
    .sort()
    .map(name => ({ name, sql: readFileSync(join(folder, name), 'utf8') }));
}

export function checkAccessRules(migrations) {
  const findings = [];
  const tables = new Map(); // name -> { file, rls, policies }
  const functions = new Map(); // name -> { file, definer, searchPath, returnsTrigger, revoked }
  const buckets = [];
  const storagePolicies = [];

  for (const { name: file, sql } of migrations) {
    // Function bodies ($$ … $$) may contain ";" – keep them in one piece.
    const withoutBodies = sql.replace(/\$\$[\s\S]*?\$\$/g, '$$body$$');
    for (const statement of statementsOf(withoutBodies)) {
      const lower = statement.toLowerCase();
      let match;
      if ((match = /^create table (?:if not exists )?public\.(\w+)/.exec(lower))) {
        tables.set(match[1], { file, rls: false, policies: [] });
      } else if ((match = /^alter table public\.(\w+) enable row level security/.exec(lower))) {
        if (tables.has(match[1])) tables.get(match[1]).rls = true;
      } else if ((match = /^create policy "([^"]+)" on (public|storage)\.(\w+) (.*)$/.exec(lower))) {
        const [, policy, schema, table, rest] = match;
        if (schema === 'storage') storagePolicies.push({ file, policy, rest });
        else if (tables.has(table)) tables.get(table).policies.push({ policy, rest });
        else findings.push(`${file}: policy "${policy}" on unknown table public.${table}`);
      } else if ((match = /^create (?:or replace )?function public\.(\w+)/.exec(lower))) {
        functions.set(match[1], {
          file,
          definer: lower.includes('security definer'),
          searchPath: /set search_path = ''/.test(lower),
          returnsTrigger: /returns trigger/.test(lower),
          revoked: false,
        });
      } else if ((match = /^revoke all on function public\.(\w+)\([^)]*\) from (.*)$/.exec(lower))) {
        if (functions.has(match[1]) && /public/.test(match[2]) && /anon/.test(match[2])) functions.get(match[1]).revoked = true;
      } else if (lower.startsWith('insert into storage.buckets')) {
        buckets.push({ file, isPublic: !/values \('[^']+', '[^']+', false/.test(lower) });
      }
    }
  }

  for (const [table, info] of tables) {
    if (!info.rls) findings.push(`${info.file}: table public.${table} has no row level security`);
    if (info.policies.length === 0) findings.push(`${info.file}: table public.${table} has no policy (nobody can use it)`);
    for (const { policy, rest } of info.policies) {
      if (!rest.includes('auth.uid()')) findings.push(`${info.file}: policy "${policy}" on public.${table} is not bound to auth.uid()`);
      if (/using \(\s*true\s*\)|with check \(\s*true\s*\)/.test(rest)) findings.push(`${info.file}: policy "${policy}" is open to everyone`);
    }
  }
  for (const [name, info] of functions) {
    if (!info.definer) continue;
    if (!info.searchPath) findings.push(`${info.file}: security definer function public.${name} does not fix its search_path`);
    if (!info.returnsTrigger && !info.revoked) {
      findings.push(`${info.file}: security definer function public.${name} is still executable by public/anon`);
    }
  }
  for (const bucket of buckets) if (bucket.isPublic) findings.push(`${bucket.file}: a storage bucket is public`);
  for (const { file, policy, rest } of storagePolicies) {
    if (!rest.includes('bucket_id =')) findings.push(`${file}: storage policy "${policy}" does not name its bucket`);
    if (!/storage\.foldername\(name\)\)\[1\] = auth\.uid\(\)::text/.test(rest)) {
      findings.push(`${file}: storage policy "${policy}" does not limit to the user's own folder`);
    }
  }
  return { findings, tables: [...tables.keys()], storagePolicies: storagePolicies.length };
}
