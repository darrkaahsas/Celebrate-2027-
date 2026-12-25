-- Celebrate 2027 — Supabase schema
-- Run this once in: Supabase Dashboard -> SQL Editor -> New query -> Run.

create table if not exists public.wishes (
  id            text primary key,
  created_at    timestamptz not null default now(),
  receiver_name text not null check (char_length(receiver_name) between 1 and 60),
  sender_name   text not null check (char_length(sender_name)   between 1 and 60),
  nickname      text check (nickname is null or char_length(nickname) <= 40),
  relationship  text check (relationship is null or char_length(relationship) <= 40),
  category      text not null check (char_length(category) <= 40),
  language      text not null check (language in ('hi', 'en')),
  animation     text not null check (animation in ('gold', 'fireworks', 'magic3d', 'neon', 'confetti')),
  wish_key      text not null check (char_length(wish_key) <= 40),
  message       text not null check (char_length(message) between 1 and 600)
);

-- Row Level Security: visitors can CREATE a wish, but cannot list or read the table.
alter table public.wishes enable row level security;

drop policy if exists "anon can create wishes" on public.wishes;
create policy "anon can create wishes"
  on public.wishes for insert
  to anon
  with check (true);

-- No select policy for anon: nobody can enumerate all wishes with the public key.

-- Read exactly one wish by its unguessable ID, through a narrow function.
create or replace function public.get_wish(p_id text)
returns table (
  id text,
  receiver_name text,
  sender_name text,
  nickname text,
  relationship text,
  category text,
  language text,
  animation text,
  wish_key text,
  message text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select w.id, w.receiver_name, w.sender_name, w.nickname, w.relationship,
         w.category, w.language, w.animation, w.wish_key, w.message, w.created_at
  from public.wishes w
  where w.id = p_id
  limit 1;
$$;

revoke all on function public.get_wish(text) from public;
grant execute on function public.get_wish(text) to anon, authenticated;

-- Light server-side flood guard: at most 500 NEW wishes per hour across ALL visitors.
-- Change the 500 below to suit your traffic. Per-visitor rate limiting needs an Edge Function in front of this table.
create index if not exists wishes_created_at_idx on public.wishes (created_at);

create or replace function public.wish_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (select count(*) from public.wishes where created_at > now() - interval '1 hour') >= 500 then
    raise exception 'Too many wishes right now. Please try again in a little while.';
  end if;
  return new;
end;
$$;

drop trigger if exists wishes_rate_limit on public.wishes;
create trigger wishes_rate_limit
  before insert on public.wishes
  for each row execute function public.wish_rate_limit();
