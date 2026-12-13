-- ===== Live Slides — full database setup (run once in a new Supabase project: SQL Editor → New query → Run) =====
-- Tables: sessions · session_keys (presenter keys, no client access) · responses · mod
-- All writes go through the functions below; the presenter functions check the key.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.sessions (
  id            text primary key,
  current_slide int  not null default 0,
  show_pins     boolean not null default true,
  timer_started timestamptz,            -- when the talk timer was (re)started; null = not running
  timer_base    numeric not null default 0  -- seconds already counted before the last start
);

create table if not exists public.session_keys (
  session_id  text primary key references public.sessions(id) on delete cascade,
  control_key text not null
);

create table if not exists public.responses (
  session_id  text not null references public.sessions(id) on delete cascade,
  slide_id    text not null,
  participant text not null,
  value       jsonb not null,
  created_at  timestamptz not null default now(),
  primary key (session_id, slide_id, participant)
);

create table if not exists public.mod (
  session_id text not null references public.sessions(id) on delete cascade,
  slide_id   text not null,
  item       text not null,
  kind       text not null check (kind in ('hide', 'answered')),
  primary key (session_id, slide_id, item, kind)
);

-- Read access for browsers; no direct writes; keys are never readable
alter table public.sessions     enable row level security;
alter table public.session_keys enable row level security;
alter table public.responses    enable row level security;
alter table public.mod          enable row level security;
drop policy if exists "read sessions"  on public.sessions;
drop policy if exists "read responses" on public.responses;
drop policy if exists "read mod"       on public.mod;
create policy "read sessions"  on public.sessions  for select using (true);
create policy "read responses" on public.responses for select using (true);
create policy "read mod"       on public.mod       for select using (true);
-- new projects do not grant table access to the browser roles by default
grant usage on schema public to anon, authenticated;
grant select on public.sessions, public.responses, public.mod to anon, authenticated;

-- Replica identity full so realtime DELETE events carry slide_id
alter table public.responses replica identity full;
alter table public.mod       replica identity full;

-- ---- helpers
create or replace function public._key_ok(p_session text, p_key text) returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from session_keys where session_id = p_session and control_key = p_key);
$$;

-- ---- audience: one answer per phone per slide (can be changed)
create or replace function public.submit(p_session text, p_slide_id text, p_participant text, p_value jsonb) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from sessions where id = p_session) then raise exception 'no session'; end if;
  if length(p_slide_id) > 120 or length(p_participant) > 64 or pg_column_size(p_value) > 4000 then raise exception 'too large'; end if;
  insert into responses(session_id, slide_id, participant, value) values (p_session, p_slide_id, p_participant, p_value)
  on conflict (session_id, slide_id, participant) do update set value = excluded.value, created_at = now();
end $$;

-- ---- presenter (key required)
create or replace function public.set_slide(p_session text, p_key text, p_slide int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not _key_ok(p_session, p_key) then raise exception 'bad key'; end if;
  -- the talk timer starts by itself on the first move past the cover
  update sessions set current_slide = p_slide,
    timer_started = case when p_slide > 0 and timer_started is null and timer_base = 0 then now() else timer_started end
  where id = p_session;
end $$;

create or replace function public.reset_slide(p_session text, p_key text, p_slide_id text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not _key_ok(p_session, p_key) then raise exception 'bad key'; end if;
  delete from responses where session_id = p_session and (slide_id = p_slide_id or slide_id like p_slide_id || ':%');
  delete from mod where session_id = p_session and slide_id = p_slide_id;
  update sessions set id = id where id = p_session;  -- touch the row so screens refresh
end $$;

create or replace function public.moderate(p_session text, p_key text, p_slide_id text, p_item text, p_kind text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not _key_ok(p_session, p_key) then raise exception 'bad key'; end if;
  if p_on then insert into mod values (p_session, p_slide_id, p_item, p_kind) on conflict do nothing;
  else delete from mod where session_id = p_session and slide_id = p_slide_id and item = p_item and kind = p_kind; end if;
  update sessions set id = id where id = p_session;
end $$;

create or replace function public.set_pins(p_session text, p_key text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not _key_ok(p_session, p_key) then raise exception 'bad key'; end if;
  update sessions set show_pins = p_on where id = p_session;
end $$;

-- ---- talk timer (server clock)
create or replace function public.timer_now(p_session text) returns table(elapsed numeric, running boolean)
language sql security definer set search_path = public stable as $$
  select timer_base + coalesce(extract(epoch from now() - timer_started), 0), timer_started is not null
  from sessions where id = p_session;
$$;

create or replace function public.timer_ctl(p_session text, p_key text, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not _key_ok(p_session, p_key) then raise exception 'bad key'; end if;
  if p_action = 'start' then update sessions set timer_started = coalesce(timer_started, now()) where id = p_session;
  elsif p_action = 'pause' then update sessions set timer_base = timer_base + coalesce(extract(epoch from now() - timer_started), 0), timer_started = null where id = p_session;
  elsif p_action = 'reset' then update sessions set timer_base = 0, timer_started = null where id = p_session;
  else raise exception 'bad action'; end if;
end $$;

revoke all on function public._key_ok(text, text) from public, anon, authenticated;
grant execute on function public.submit(text, text, text, jsonb), public.set_slide(text, text, int), public.reset_slide(text, text, text),
  public.moderate(text, text, text, text, text, boolean), public.set_pins(text, text, boolean),
  public.timer_now(text), public.timer_ctl(text, text, text) to anon, authenticated;

-- ---- realtime
do $$ begin
  begin alter publication supabase_realtime add table public.sessions;  exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.responses; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.mod;       exception when duplicate_object then null; end;
end $$;

-- ---- decks (one row each) + a random presenter key for each
insert into public.sessions(id) values ('staff'), ('square'), ('siou') on conflict do nothing;
insert into public.session_keys(session_id, control_key)
  select id, encode(extensions.gen_random_bytes(9), 'hex') from public.sessions
  where id not in (select session_id from public.session_keys);

-- Your presenter keys (copy the one for "staff"):
select session_id, control_key from public.session_keys order by session_id;
