create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  person text not null check (length(trim(person)) between 1 and 60),
  title text not null check (length(trim(title)) between 1 and 80),
  current integer not null default 0 check (current >= 0),
  target integer not null check (target between 1 and 1000000),
  emoji text not null default '✨',
  color text not null default 'mint'
    check (color in ('mint', 'blue', 'lilac', 'peach', 'yellow', 'pink')),
  created_at timestamptz not null default now(),
  unique (person, title)
);

create index if not exists challenges_person_created_at_idx
  on public.challenges (person, created_at);

alter table public.challenges enable row level security;

drop policy if exists "Anyone can view challenges" on public.challenges;
create policy "Anyone can view challenges"
  on public.challenges for select
  to anon, authenticated
  using (true);

drop policy if exists "Anyone can create challenges" on public.challenges;
create policy "Anyone can create challenges"
  on public.challenges for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Anyone can update challenges" on public.challenges;
create policy "Anyone can update challenges"
  on public.challenges for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "Anyone can delete challenges" on public.challenges;
create policy "Anyone can delete challenges"
  on public.challenges for delete
  to anon, authenticated
  using (true);

grant select, insert, update, delete on public.challenges to anon, authenticated;

insert into public.challenges (person, title, current, target, emoji, color)
select progress.person, legacy.title, legacy.current, 100, legacy.emoji, legacy.color
from public.progress as progress
cross join lateral (
  values
    ('Filmer'::text, progress.movies, '🎬'::text, 'blue'::text),
    ('Trening'::text, progress.workouts, '🏃'::text, 'mint'::text),
    ('Smash'::text, progress.smash_sets, '🎮'::text, 'yellow'::text)
) as legacy(title, current, emoji, color)
on conflict (person, title) do nothing;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'challenges'
     ) then
    alter publication supabase_realtime add table public.challenges;
  end if;
end
$$;
