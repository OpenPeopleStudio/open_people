-- Lantern honeypot events from openpeople.ai.
-- Durable log of side-game and probe visits. No public read. IP is stored hashed.
--
-- Forward: create table + RLS + service_role only.
-- Backout: drop table public.lantern_events;
--
-- Unapplied in this PR. Tom's database desk reviews and applies it.
-- Application code fail-softs if the table is missing.

create table if not exists public.lantern_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  visit_id text not null,
  kind text not null,
  path text not null,
  verdict text not null,
  detail text,
  user_agent text,
  ip_hash text,
  request_id text,
  constraint lantern_events_kind_check
    check (kind in (
      'enter', 'room', 'door_right', 'door_wrong', 'canary', 'purpose', 'js',
      'harvest', 'staff', 'export', 'cred', 'inject', 'probe', 'payload',
      'talk', 'stage', 'reward', 'hint', 'ops', 'duty'
    )),
  constraint lantern_events_verdict_check
    check (verdict in ('visit', 'play', 'scrape', 'probe', 'malicious'))
);

create index if not exists lantern_events_created_idx
  on public.lantern_events (created_at desc);

create index if not exists lantern_events_visit_idx
  on public.lantern_events (visit_id, created_at desc);

alter table public.lantern_events enable row level security;
alter table public.lantern_events force row level security;

revoke all on table public.lantern_events from public, anon, authenticated;
grant all on table public.lantern_events to service_role;

drop policy if exists "service_role_only_lantern_events" on public.lantern_events;
create policy "service_role_only_lantern_events"
  on public.lantern_events
  for all
  to service_role
  using (true)
  with check (true);

comment on table public.lantern_events is
  'Lantern honeypot events. RLS on, no anon/authenticated access. Service-role only. IP stored as a hash.';
