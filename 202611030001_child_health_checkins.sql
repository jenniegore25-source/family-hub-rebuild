-- Family Hub: child mood check-ins
-- Additive migration only; review and apply after staging verification.
-- Detailed health records remain in public.records with existing parent-only RLS.

create table if not exists public.health_checkins (
  id uuid primary key default gen_random_uuid(),
  profile_id text not null references public.profiles(id) on delete cascade,
  mood text not null check (mood in ('great', 'happy', 'okay', 'sad', 'upset')),
  note varchar(250),
  checkin_date date not null default (now() at time zone 'utc')::date,
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists health_checkins_profile_created_idx on public.health_checkins (profile_id, created_at desc);
alter table public.health_checkins enable row level security;

drop policy if exists health_checkins_parent_manage on public.health_checkins;
create policy health_checkins_parent_manage on public.health_checkins for all to authenticated using (private.is_parent()) with check (private.is_parent());

drop policy if exists health_checkins_child_read_own on public.health_checkins;
create policy health_checkins_child_read_own on public.health_checkins for select to authenticated using (profile_id = private.current_profile_id());

drop policy if exists health_checkins_child_insert_own on public.health_checkins;
create policy health_checkins_child_insert_own on public.health_checkins for insert to authenticated with check (profile_id = private.current_profile_id() and created_by = auth.uid() and exists (select 1 from public.profiles p where p.id = profile_id and p.role = 'child'));

comment on table public.health_checkins is 'Simple child mood check-ins. Parents can view/manage all; children can insert and read only their own.';
