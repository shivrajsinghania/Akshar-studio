-- Akshar Studio — Neon Postgres Schema
-- Run this once in the Neon SQL Editor before connecting the live Admin panel .

create table if not exists settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists audit_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  action text not null,          -- login_ok, login_fail, set, delete
  key text,
  ip_hash text,
  detail jsonb
);

create table if not exists login_attempts (
  id bigserial primary key,
  at timestamptz not null default now(),
  ip_hash text not null,
  ok boolean not null
);

-- Phase 2 (create now, use later): replaces Apps Script for orders and status lookup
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
);

create index if not exists idx_login_attempts_ip_at on login_attempts (ip_hash, at desc);
create index if not exists idx_audit_log_at on audit_log (at desc);
