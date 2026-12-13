// @vitest-environment node
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// Isolated PostgreSQL fixtures: never change live accounts or staff assignments.
const admin = '00000000-0000-0000-0000-000000000001';
const teacher = '00000000-0000-0000-0000-000000000002';
const pending = '00000000-0000-0000-0000-000000000003';
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon;
    CREATE ROLE authenticated;
    CREATE ROLE service_role;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$
      SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    GRANT USAGE ON SCHEMA auth TO authenticated;
    CREATE TYPE public.app_role AS ENUM ('admin', 'teacher');
    CREATE TABLE public.user_roles (user_id uuid, role public.app_role);
    INSERT INTO public.user_roles VALUES ('${admin}', 'admin'), ('${teacher}', 'teacher');
    GRANT SELECT ON public.user_roles TO authenticated;
    ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
  `);
  // Exercise the deployed SQL, not a JavaScript reimplementation of its rules.
  await db.exec(readFileSync(new URL('../../drizzle/migrations/0003_restrict_staff_role_lookup.sql', import.meta.url), 'utf8'));
  await db.exec(`CREATE POLICY roles_read ON public.user_roles FOR SELECT TO authenticated
    USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));`);
});

afterAll(async () => { await db?.close(); });

async function lookup(caller: string, target: string, role: 'admin' | 'teacher') {
  await db.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [caller]);
  await db.exec('SET ROLE authenticated');
  try {
    const result = await db.query<{ allowed: boolean }>('SELECT public.has_role($1::uuid, $2::public.app_role) AS allowed', [target, role]);
    return result.rows[0]?.allowed;
  } finally { await db.exec('RESET ROLE'); }
}

describe('Staff role privacy', () => {
  it('does not reveal administrator membership to a teacher', async () => {
    expect(await lookup(teacher, admin, 'admin')).toBe(false);
  });
  it('does not reveal teacher membership to a pending account', async () => {
    expect(await lookup(pending, teacher, 'teacher')).toBe(false);
  });
  it('does not reveal roles without a signed-in identity', async () => {
    expect(await lookup('', admin, 'admin')).toBe(false);
  });
  it('allows teachers to check their own role', async () => {
    expect(await lookup(teacher, teacher, 'teacher')).toBe(true);
    expect(await lookup(teacher, teacher, 'admin')).toBe(false);
  });
  it('preserves administrator self-checks used by protected actions', async () => {
    expect(await lookup(admin, admin, 'admin')).toBe(true);
  });
  it('preserves administrators’ authorized staff lookups', async () => {
    expect(await lookup(admin, teacher, 'teacher')).toBe(true);
    expect(await lookup(admin, teacher, 'admin')).toBe(false);
  });
  it('keeps role-table reads private without recursive policy errors', async () => {
    for (const [caller, expected] of [[teacher, [teacher]], [pending, []], [admin, [admin, teacher]]] as const) {
      await db.query("SELECT set_config('request.jwt.claim.sub', $1, false)", [caller]);
      await db.exec('SET ROLE authenticated');
      try {
        const result = await db.query<{ user_id: string }>('SELECT user_id FROM public.user_roles ORDER BY user_id');
        expect(result.rows.map(row => row.user_id)).toEqual(expected);
      } finally { await db.exec('RESET ROLE'); }
    }
  });
  it('does not grant anonymous callers access to the role function', async () => {
    const result = await db.query<{ allowed: boolean }>("SELECT has_function_privilege('anon', 'public.has_role(uuid,public.app_role)', 'EXECUTE') AS allowed");
    expect(result.rows[0]?.allowed).toBe(false);
  });
});