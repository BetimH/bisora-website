-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  type text not null default 'quote' check (type in ('quote','order','contact')),
  status text not null default 'New' check (status in ('New','Reviewing','Quote Sent','Approved','In Progress','Completed','Rejected')),
  services text[] not null default '{}',
  project_name text, description text, goals text, features text, refs text, existing_url text,
  budget text, timeline text,
  name text not null check (length(name) < 200), email text not null check (length(email) < 200),
  company text, phone text, message text,
  notes text not null default ''
);
alter table public.requests enable row level security;

-- Visitors (anon key) may ONLY insert new rows. They cannot read, change or delete anything.
create policy "public can submit" on public.requests for insert to anon
  with check (status = 'New' and notes = '' and coalesce(length(description),0) < 5000 and coalesce(length(message),0) < 5000);

-- Only the signed-in admin account may read, update or delete. Enforced by the database, not the browser.
create policy "admin read"   on public.requests for select to authenticated using ((auth.jwt() ->> 'email') = 'bisorastudio@gmail.com');
create policy "admin update" on public.requests for update to authenticated using ((auth.jwt() ->> 'email') = 'bisorastudio@gmail.com') with check ((auth.jwt() ->> 'email') = 'bisorastudio@gmail.com');
create policy "admin delete" on public.requests for delete to authenticated using ((auth.jwt() ->> 'email') = 'bisorastudio@gmail.com');
