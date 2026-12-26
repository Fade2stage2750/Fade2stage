-- Where answers from the /referrals form are kept. Paste into Supabase's SQL Editor and run once.
-- The website can only add rows. It can't read, change or delete them; you see them in the Table Editor.
create table public.referral_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  work_email text not null check (char_length(work_email) between 3 and 254),
  role text not null check (role in ('Line Producer', 'UPM', 'Production Accountant', 'Other')),
  profile_url text check (char_length(profile_url) <= 500),
  primary_states text not null check (char_length(primary_states) between 1 and 200),
  budget_range text not null check (budget_range in ('$10K–$99K', '$100K–$20M', '$20M+ Custom Inquiry')),
  own_production boolean not null default false,
  message text check (char_length(message) <= 4000)
);

alter table public.referral_applications enable row level security;

revoke all on public.referral_applications from anon, authenticated;
grant insert (full_name, work_email, role, profile_url, primary_states, budget_range, own_production, message)
  on public.referral_applications to anon;

create policy "Anyone can apply" on public.referral_applications for insert to anon with check (true);
