import { neon } from "@neondatabase/serverless";

let cachedSql = null;
let schemaReadyPromise = null;

export function isDbConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
}

export function isLiveAuthConfigured() {
  return Boolean(
    isDbConfigured() &&
      process.env.ADMIN_PASSWORD_HASH &&
      process.env.ADMIN_PASSWORD_HASH.trim() &&
      process.env.ADMIN_SESSION_SECRET &&
      process.env.ADMIN_SESSION_SECRET.trim()
  );
}

export function getSql() {
  if (!isDbConfigured()) {
    throw new Error("DATABASE_URL is not configured");
  }
  if (!cachedSql) {
    cachedSql = neon(process.env.DATABASE_URL);
  }
  return cachedSql;
}

/**
 * Automatically creates required tables and indexes on first DB use.
 * Safe to run repeatedly (idempotent) and cached once per serverless cold start.
 */
export async function ensureSchema(sql) {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await sql`
        create table if not exists settings (
          key text primary key,
          value jsonb not null,
          updated_at timestamptz not null default now()
        )
      `;
      await sql`
        create table if not exists audit_log (
          id bigserial primary key,
          at timestamptz not null default now(),
          action text not null,
          key text,
          ip_hash text,
          detail jsonb
        )
      `;
      await sql`
        create table if not exists login_attempts (
          id bigserial primary key,
          at timestamptz not null default now(),
          ip_hash text not null,
          ok boolean not null
        )
      `;
      await sql`
        create table if not exists orders (
          id bigserial primary key,
          code text unique not null,
          created_at timestamptz not null default now(),
          coaching text,
          service text,
          qty int,
          urgent boolean default false,
          phone_last4 text,
          payload jsonb,
          status text not null default 'received',
          amount_due int,
          preview_urls jsonb not null default '[]'
        )
      `;
      await sql`create index if not exists idx_login_attempts_ip_at on login_attempts (ip_hash, at desc)`;
      await sql`create index if not exists idx_audit_log_at on audit_log (at desc)`;
    })().catch((err) => {
      // Reset cache so a transient error can retry on the next request.
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}
