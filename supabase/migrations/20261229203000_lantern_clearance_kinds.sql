-- Add clearance-game event kinds to lantern_events.
-- Unapplied. Fail-soft if the table is missing or the old check is still in place.
--
-- Forward: replace kind check.
-- Backout: restore the 0.5.29 kind list.

alter table public.lantern_events
  drop constraint if exists lantern_events_kind_check;

alter table public.lantern_events
  add constraint lantern_events_kind_check
  check (kind in (
    'enter', 'room', 'door_right', 'door_wrong', 'canary', 'purpose', 'js',
    'harvest', 'staff', 'export', 'cred', 'inject', 'probe', 'payload',
    'talk', 'stage', 'reward', 'hint', 'ops', 'duty'
  ));
