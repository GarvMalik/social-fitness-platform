// Test harness: runs the real migrations in PGlite with a minimal stub of Supabase's auth schema and roles.
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';
import { readFileSync, readdirSync } from 'node:fs';

const MIGRATIONS = new URL('../migrations/', import.meta.url);

const SUPABASE_STUB = `
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema extensions;
  create extension pgcrypto schema extensions;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, extensions, public to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`;

export async function freshDb() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_STUB);
  for (const f of readdirSync(MIGRATIONS).filter((n) => n.endsWith('.sql')).sort()) {
    // Supabase already has pgcrypto in the extensions schema; skip the bare create here.
    await db.exec(readFileSync(new URL(f, MIGRATIONS), 'utf8').replace(/create extension if not exists pgcrypto;/, ''));
  }
  return db;
}

export async function newUser(db) {
  const { rows } = await db.query('insert into auth.users values (gen_random_uuid()) returning id');
  return rows[0].id;
}

/** Runs fn's SQL as an authenticated client user (RLS applies), like a supabase-js call. */
export async function as(db, userId, sql, params = []) {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [userId ?? '']);
    await tx.exec(`set local role ${userId ? 'authenticated' : 'anon'}`);
    return tx.query(sql, params);
  });
}

/** Asserts that a call fails with a message containing `code`. */
export async function rejects(promise, code) {
  try { await promise; } catch (e) { if (String(e.message).includes(code)) return; throw new Error(`Expected ${code}, got: ${e.message}`); }
  throw new Error(`Expected ${code}, but the call succeeded`);
}
