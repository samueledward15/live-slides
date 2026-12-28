-- ===== Live Slides Studio — run ONCE in the Supabase SQL Editor (New query → paste → Run) =====
-- Adds its own tables (names start with st_). It does not touch the older sessions / responses / mod tables.
-- The result at the bottom is your private Studio link. Keep it to yourself: whoever has it can edit your decks.
-- Browsers never read these tables directly: everything goes through the functions below, which check the key.

create table if not exists public.st_spaces  (id text primary key, key_hash text not null, created_at timestamptz not null default now());
create table if not exists public.st_decks   (space text not null references public.st_spaces(id) on delete cascade, id text not null, data jsonb not null, updated_at timestamptz not null default now(), primary key (space, id));
create table if not exists public.st_images  (id text primary key, space text not null references public.st_spaces(id) on delete cascade, data text not null, created_at timestamptz not null default now());
create table if not exists public.st_live    (code text primary key, key_hash text not null, space text not null references public.st_spaces(id) on delete cascade, deck jsonb not null, state jsonb not null default '{"cur":0}', touched_at timestamptz not null default now());
create table if not exists public.st_people  (code text not null references public.st_live(code) on delete cascade, pid text not null, name text not null default '', seen timestamptz not null default now(), primary key (code, pid));
create table if not exists public.st_answers (id uuid primary key default gen_random_uuid(), code text not null references public.st_live(code) on delete cascade, slide text not null, pid text not null, v jsonb not null, many boolean not null default false, hidden boolean not null default false, done boolean not null default false, at timestamptz not null default now());
create table if not exists public.st_ups     (answer uuid not null references public.st_answers(id) on delete cascade, pid text not null, primary key (answer, pid));
create unique index if not exists st_answers_one on public.st_answers (code, slide, pid) where not many;
create index if not exists st_answers_slide on public.st_answers (code, slide);

alter table public.st_spaces  enable row level security;
alter table public.st_decks   enable row level security;
alter table public.st_images  enable row level security;
alter table public.st_live    enable row level security;
alter table public.st_people  enable row level security;
alter table public.st_answers enable row level security;
alter table public.st_ups     enable row level security;
revoke all on public.st_spaces, public.st_decks, public.st_images, public.st_live, public.st_people, public.st_answers, public.st_ups from anon, authenticated;

-- ---------- internal helpers (not callable from a browser) ----------
create or replace function public.st__hash(k text) returns text language sql immutable set search_path = '' as $$ select encode(sha256(convert_to(coalesce(k,''), 'utf8')), 'hex') $$;
create or replace function public.st__space(p_space text, p_key text) returns void language plpgsql stable set search_path = '' as $$
begin if not exists (select 1 from public.st_spaces where id = p_space and key_hash = public.st__hash(p_key)) then raise exception 'bad key' using errcode = '28000'; end if; end $$;
create or replace function public.st__host(p_code text, p_key text) returns void language plpgsql stable set search_path = '' as $$
begin if not exists (select 1 from public.st_live where code = p_code and key_hash = public.st__hash(p_key)) then raise exception 'bad key' using errcode = '28000'; end if; end $$;
create or replace function public.st__ms(t timestamptz) returns bigint language sql immutable set search_path = '' as $$ select floor(extract(epoch from t) * 1000)::bigint $$;

-- ---------- studio: decks and pictures ----------
create or replace function public.st_list(p_space text, p_key text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin perform public.st__space(p_space, p_key);
  return coalesce((select jsonb_agg(d.data || jsonb_build_object('id', d.id) order by d.updated_at desc) from public.st_decks d where d.space = p_space), '[]'); end $$;
create or replace function public.st_save(p_space text, p_key text, p_id text, p_data jsonb) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.st__space(p_space, p_key);
  if length(p_id) > 60 or length(p_data::text) > 3000000 then raise exception 'too big'; end if;
  insert into public.st_decks(space, id, data) values (p_space, p_id, p_data) on conflict (space, id) do update set data = excluded.data, updated_at = now(); end $$;
create or replace function public.st_delete(p_space text, p_key text, p_id text) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.st__space(p_space, p_key); delete from public.st_decks where space = p_space and id = p_id; end $$;
create or replace function public.st_image_put(p_space text, p_key text, p_data text) returns text language plpgsql security definer set search_path = '' as $$
declare v_id text := replace(gen_random_uuid()::text, '-', '');
begin perform public.st__space(p_space, p_key);
  if length(p_data) > 2500000 or p_data !~ '^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$' then raise exception 'bad image'; end if;
  insert into public.st_images(id, space, data) values (v_id, p_space, p_data); return v_id; end $$;
create or replace function public.st_image(p_id text) returns text language sql stable security definer set search_path = '' as $$ select data from public.st_images where id = p_id $$;

-- ---------- a live talk: start, then control with the talk key ----------
create or replace function public.st_start(p_space text, p_key text, p_deck jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_code text; v_key text := replace(gen_random_uuid()::text, '-', ''); i int := 0;
begin perform public.st__space(p_space, p_key);
  if length(p_deck::text) > 3000000 or jsonb_typeof(p_deck->'slides') <> 'array' then raise exception 'bad deck'; end if;
  delete from public.st_live where touched_at < now() - interval '30 days';       -- old talks and their answers are cleaned up
  loop v_code := lpad(floor(random() * 1000000)::int::text, 6, '0'); i := i + 1;
    exit when not exists (select 1 from public.st_live where code = v_code); if i > 50 then raise exception 'try again'; end if; end loop;
  insert into public.st_live(code, key_hash, space, deck) values (v_code, public.st__hash(v_key), p_space, p_deck);
  return jsonb_build_object('code', v_code, 'key', v_key); end $$;
create or replace function public.st_host_get(p_code text, p_key text, p_full boolean) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin perform public.st__host(p_code, p_key);
  return (select jsonb_build_object('state', l.state, 'now', public.st__ms(clock_timestamp()), 'people', (select count(*) from public.st_people p where p.code = p_code and p.seen > now() - interval '2 minutes'))
    || case when p_full then jsonb_build_object('deck', l.deck) else '{}' end from public.st_live l where l.code = p_code); end $$;
-- p_patch: plain values replace; objects (locked, shown, ends...) merge one level, a null inside removes the entry
create or replace function public.st_host_set(p_code text, p_key text, p_patch jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare s jsonb; d jsonb; k text; v jsonb; n int; sl jsonb; sid text; t bigint := public.st__ms(clock_timestamp());
begin perform public.st__host(p_code, p_key);
  if length(p_patch::text) > 6000 then raise exception 'too big'; end if;
  select state, deck into s, d from public.st_live where code = p_code for update;
  for k, v in select * from jsonb_each(p_patch) loop
    if jsonb_typeof(v) = 'object' then s := s || jsonb_build_object(k, jsonb_strip_nulls(coalesce(s->k, '{}') || v)); else s := s || jsonb_build_object(k, v); end if; end loop;
  n := greatest(0, least(coalesce((s->>'cur')::int, 0), jsonb_array_length(d->'slides') - 1)); s := s || jsonb_build_object('cur', n); sl := d->'slides'->n; sid := sl->>'id';
  if sid is not null and s->'opened'->sid is null then
    s := s || jsonb_build_object('opened', coalesce(s->'opened', '{}') || jsonb_build_object(sid, t));
    if sl->>'type' = 'quiz' then s := s || jsonb_build_object('ends', coalesce(s->'ends', '{}') || jsonb_build_object(sid, t + 1000 * least(300, greatest(5, coalesce(nullif(regexp_replace(coalesce(sl->>'secs',''), '\D', '', 'g'), '')::int, 20))))); end if;
  end if;
  if p_patch ? 'countdown' and sid is not null then   -- seconds; the server clock decides when voting closes
    s := (s - 'countdown') || jsonb_build_object('ends', coalesce(s->'ends', '{}') || jsonb_build_object(sid, t + 1000 * least(600, greatest(1, (p_patch->>'countdown')::int))), 'locked', coalesce(s->'locked', '{}') - sid); end if;
  s := s || jsonb_build_object('rev', coalesce((s->>'rev')::int, 0) + 1);
  update public.st_live set state = s, touched_at = now() where code = p_code;
  return jsonb_build_object('state', s, 'now', t); end $$;
create or replace function public.st_host_rows(p_code text, p_key text, p_slides text[]) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin perform public.st__host(p_code, p_key);
  return coalesce((select jsonb_object_agg(x.slide, x.r) from (
    select a.slide, jsonb_agg(jsonb_build_object('id', a.id, 'v', a.v, 'h', left(md5(p_code || a.pid), 10), 'n', coalesce(p.name, ''), 'x', a.hidden, 'd', a.done, 'up', (select count(*) from public.st_ups u where u.answer = a.id),
      't', public.st__ms(a.at) - coalesce((l.state->'opened'->>a.slide)::bigint, public.st__ms(a.at))) order by a.at) r
    from public.st_answers a join public.st_live l on l.code = a.code left join public.st_people p on p.code = a.code and p.pid = a.pid
    where a.code = p_code and a.slide = any(p_slides) group by a.slide) x), '{}'); end $$;
create or replace function public.st_host_people(p_code text, p_key text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin perform public.st__host(p_code, p_key); return coalesce((select jsonb_agg(name order by name) from public.st_people where code = p_code and name <> ''), '[]'); end $$;
create or replace function public.st_host_mod(p_code text, p_key text, p_id uuid, p_hidden boolean, p_done boolean) returns void language plpgsql security definer set search_path = '' as $$
begin perform public.st__host(p_code, p_key); update public.st_answers set hidden = coalesce(p_hidden, hidden), done = coalesce(p_done, done) where id = p_id and code = p_code; end $$;
-- clear a slide: answers go, and its opened / ends / shown / locked marks restart
create or replace function public.st_host_clear(p_code text, p_key text, p_slide text) returns jsonb language plpgsql security definer set search_path = '' as $$
begin perform public.st__host(p_code, p_key); delete from public.st_answers where code = p_code and slide = p_slide;
  update public.st_live set state = state || jsonb_build_object('opened', coalesce(state->'opened','{}') - p_slide, 'ends', coalesce(state->'ends','{}') - p_slide, 'shown', coalesce(state->'shown','{}') - p_slide, 'locked', coalesce(state->'locked','{}') - p_slide, 'spin', coalesce(state->'spin','{}') - p_slide) where code = p_code;
  return public.st_host_set(p_code, p_key, '{}'); end $$;

-- ---------- audience phones: only the current slide, never the notes; the right answer only after it is revealed ----------
create or replace function public.st_go_state(p_code text, p_pid text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare l public.st_live; sl jsonb; sid text; shown boolean;
begin select * into l from public.st_live where code = p_code; if not found then return null; end if;
  if length(p_pid) between 10 and 60 and (exists (select 1 from public.st_people where code = p_code and pid = p_pid) or (select count(*) from public.st_people where code = p_code) < 3000) then
    insert into public.st_people(code, pid) values (p_code, p_pid) on conflict (code, pid) do update set seen = now() where public.st_people.seen < now() - interval '30 seconds'; end if;
  sl := l.deck->'slides'->((l.state->>'cur')::int); sid := sl->>'id'; shown := coalesce((l.state->'shown'->>sid)::boolean, false);
  sl := sl - 'notes' - 'ex' - 'el'; if not shown then sl := sl - 'correct' - 'target' - 'why'; end if;
  return jsonb_build_object('slide', sl, 'i', (l.state->>'cur')::int, 'rev', coalesce((l.state->>'rev')::int, 0), 'now', public.st__ms(clock_timestamp()),
    'title', l.deck->>'name', 'theme', l.deck->>'theme', 'dir', l.deck->>'dir', 'shown', shown, 'react', coalesce((l.state->>'react')::boolean, false),
    'locked', coalesce((l.state->'locked'->>sid)::boolean, false), 'ends', l.state->'ends'->sid, 'opened', l.state->'opened'->sid,
    'names', exists (select 1 from jsonb_array_elements(l.deck->'slides') x where x->>'type' in ('quiz', 'board', 'wheel')),
    'name', coalesce((select name from public.st_people where code = p_code and pid = p_pid), ''),
    'mine', coalesce((select jsonb_agg(jsonb_build_object('v', a.v, 't', public.st__ms(a.at) - coalesce((l.state->'opened'->>sid)::bigint, 0)) order by a.at) from public.st_answers a where a.code = p_code and a.slide = sid and a.pid = p_pid), '[]'),
    'qs', case when sl->>'type' = 'qa' then coalesce((select jsonb_agg(q order by q->'up' desc) from (select jsonb_build_object('id', a.id, 't', a.v->>'t', 'd', a.done, 'up', (select count(*) from public.st_ups u where u.answer = a.id), 'me', exists (select 1 from public.st_ups u where u.answer = a.id and u.pid = p_pid)) q
      from public.st_answers a where a.code = p_code and a.slide = sid and not a.hidden order by a.at desc limit 60) z), '[]') end); end $$;
create or replace function public.st_go_name(p_code text, p_pid text, p_name text) returns void language plpgsql security definer set search_path = '' as $$
begin if length(p_pid) not between 10 and 60 then raise exception 'bad id'; end if;
  update public.st_people set name = left(btrim(regexp_replace(p_name, '\s+', ' ', 'g')), 30) where code = p_code and pid = p_pid; end $$;
create or replace function public.st_go_send(p_code text, p_pid text, p_slide text, p_v jsonb) returns text language plpgsql security definer set search_path = '' as $$
declare l public.st_live; sl jsonb; ty text; lim int;
begin select * into l from public.st_live where code = p_code; if not found then return 'gone'; end if;
  if length(p_pid) not between 10 and 60 or jsonb_typeof(p_v) <> 'object' or length(p_v::text) > 900 then return 'bad'; end if;
  if not exists (select 1 from public.st_people where code = p_code and pid = p_pid) then return 'bad'; end if;
  sl := l.deck->'slides'->((l.state->>'cur')::int); if sl->>'id' is distinct from p_slide then return 'moved'; end if; ty := sl->>'type';
  if coalesce((l.state->'locked'->>p_slide)::boolean, false) or coalesce((l.state->'ends'->>p_slide)::bigint, 9e15) + 800 < public.st__ms(clock_timestamp()) then return 'closed'; end if;
  if ty in ('cloud', 'wall', 'qa') then
    lim := case ty when 'cloud' then 3 when 'wall' then 3 else 5 end;
    if (select count(*) from public.st_answers where code = p_code and slide = p_slide and pid = p_pid) >= lim then return 'limit'; end if;
    if length(btrim(coalesce(p_v->>'t', ''))) not between 1 and 220 then return 'bad'; end if;
    insert into public.st_answers(code, slide, pid, v, many) values (p_code, p_slide, p_pid, jsonb_build_object('t', btrim(p_v->>'t')), true);
  elsif ty = 'quiz' then
    if coalesce((l.state->'shown'->>p_slide)::boolean, false) then return 'closed'; end if;
    insert into public.st_answers(code, slide, pid, v) values (p_code, p_slide, p_pid, p_v) on conflict (code, slide, pid) where not many do nothing;   -- first answer counts
  elsif ty in ('poll', 'scale', 'tap', 'rank', 'guess', 'compare') then
    insert into public.st_answers(code, slide, pid, v) values (p_code, p_slide, p_pid, p_v) on conflict (code, slide, pid) where not many do update set v = excluded.v, at = now();
  else return 'bad'; end if;
  return 'ok'; end $$;
create or replace function public.st_go_up(p_code text, p_pid text, p_id uuid, p_on boolean) returns void language plpgsql security definer set search_path = '' as $$
begin if not exists (select 1 from public.st_people where code = p_code and pid = p_pid) or not exists (select 1 from public.st_answers where id = p_id and code = p_code and not hidden) then return; end if;
  if p_on then insert into public.st_ups values (p_id, p_pid) on conflict do nothing; else delete from public.st_ups where answer = p_id and pid = p_pid; end if; end $$;

-- ---------- who may call what ----------
do $$ declare f record; begin
  for f in select p.oid::regprocedure s, p.proname n from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace where ns.nspname = 'public' and p.proname like 'st\_%' loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
    if f.n not like 'st\_\_%' then execute format('grant execute on function %s to anon, authenticated', f.s); end if;
  end loop; end $$;

-- ---------- your workspace: made on the first run only; the link is shown once ----------
create or replace function pg_temp.st_make() returns text language plpgsql as $$
declare v_id text := left(replace(gen_random_uuid()::text, '-', ''), 10); v_key text := replace(gen_random_uuid()::text, '-', '');
begin if exists (select 1 from public.st_spaces) then return 'Already set up. Your first link still works.'; end if;
  insert into public.st_spaces(id, key_hash) values (v_id, public.st__hash(v_key));
  return 'https://live-slides-theta.vercel.app/studio#' || v_id || '.' || v_key; end $$;
select pg_temp.st_make() as your_private_studio_link;
