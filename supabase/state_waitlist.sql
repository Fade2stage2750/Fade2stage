-- Where emails from the "Join Waitlist" form on /incentives are kept. Paste into Supabase's SQL Editor and run once.
-- The website can only add rows. It can't read, change or delete them; you see them in the Table Editor.
create table public.state_waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  state_code text not null check (state_code ~ '^[A-Z]{2}$'),
  email text not null check (char_length(email) between 3 and 254)
);

alter table public.state_waitlist enable row level security;

revoke all on public.state_waitlist from anon, authenticated;
grant insert (state_code, email) on public.state_waitlist to anon;

create policy "Anyone can join" on public.state_waitlist for insert to anon with check (true);
