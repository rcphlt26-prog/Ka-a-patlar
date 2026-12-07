create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.calculators (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  slug text not null unique,
  title text not null,
  description text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.price_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  source_url text,
  source_type text not null default 'other',
  region text,
  is_published boolean not null default false,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.price_data (
  id uuid primary key default gen_random_uuid(),
  calculator_id uuid references public.calculators (id) on delete set null,
  source_id uuid references public.price_sources (id) on delete set null,
  price_type text not null,
  value numeric(14, 4) not null check (value >= 0),
  unit text not null,
  city text,
  source_name text not null,
  source_url text,
  valid_from date not null default current_date,
  valid_until date,
  updated_at timestamptz not null default now(),
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  is_demo boolean not null default false,
  is_published boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  check (valid_until is null or valid_until >= valid_from)
);

create table public.price_history (
  id uuid primary key default gen_random_uuid(),
  price_data_id uuid not null references public.price_data (id) on delete cascade,
  price_type text not null,
  value numeric(14, 4) not null check (value >= 0),
  unit text not null,
  city text,
  source_id uuid references public.price_sources (id) on delete set null,
  source_name text not null,
  source_url text,
  valid_from date not null,
  valid_until date,
  verification_status text not null,
  is_demo boolean not null,
  recorded_at timestamptz not null default now()
);

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  slug text not null unique,
  title text not null,
  summary text not null default '',
  body text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  seo_title text not null default '',
  seo_description text not null default '',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.faq (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  updated_at timestamptz not null default now()
);

create table public.calculator_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  calculator_id uuid not null references public.calculators (id) on delete cascade,
  inputs jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.saved_calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  calculator_id uuid not null references public.calculators (id) on delete cascade,
  inputs jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  kind text not null default 'general' check (kind in ('general', 'bug', 'price_correction')),
  message text not null check (char_length(message) between 1 and 5000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

create table public.admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_user_id uuid not null references public.profiles (id) on delete restrict,
  action text not null,
  resource_table text not null,
  resource_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index calculators_category_status_idx on public.calculators (category_id, status);
create index price_data_type_city_validity_idx on public.price_data (price_type, city, valid_from desc);
create index price_data_source_id_idx on public.price_data (source_id);
create index price_data_calculator_id_idx on public.price_data (calculator_id);
create index price_history_price_recorded_idx on public.price_history (price_data_id, recorded_at desc);
create index articles_category_status_idx on public.articles (category_id, status);
create index faq_category_published_sort_idx on public.faq (category_id, is_published, sort_order);
create index calculator_usage_user_created_idx on public.calculator_usage (user_id, created_at desc);
create index calculator_usage_calculator_created_idx on public.calculator_usage (calculator_id, created_at desc);
create index saved_calculations_user_created_idx on public.saved_calculations (user_id, created_at desc);
create index feedback_user_created_idx on public.feedback (user_id, created_at desc);
create index admin_logs_admin_created_idx on public.admin_logs (admin_user_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger categories_set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
create trigger calculators_set_updated_at before update on public.calculators
  for each row execute function public.set_updated_at();
create trigger price_sources_set_updated_at before update on public.price_sources
  for each row execute function public.set_updated_at();
create trigger price_data_set_updated_at before update on public.price_data
  for each row execute function public.set_updated_at();
create trigger articles_set_updated_at before update on public.articles
  for each row execute function public.set_updated_at();
create trigger faq_set_updated_at before update on public.faq
  for each row execute function public.set_updated_at();
create trigger site_settings_set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();
create trigger saved_calculations_set_updated_at before update on public.saved_calculations
  for each row execute function public.set_updated_at();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
    and (select auth.uid()) is not null
    and not public.is_admin() then
    raise exception 'Profile role changes require administrator privileges.';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

create or replace function public.create_profile_for_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_profile_for_user();

create or replace function public.record_price_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.price_history (
    price_data_id, price_type, value, unit, city, source_id, source_name,
    source_url, valid_from, valid_until, verification_status, is_demo
  )
  values (
    new.id, new.price_type, new.value, new.unit, new.city, new.source_id, new.source_name,
    new.source_url, new.valid_from, new.valid_until, new.verification_status, new.is_demo
  );
  return new;
end;
$$;

create trigger price_data_record_history
  after insert or update of price_type, value, unit, city, source_id, source_name,
    source_url, valid_from, valid_until, verification_status, is_demo
  on public.price_data
  for each row execute function public.record_price_history();

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.calculators enable row level security;
alter table public.price_data enable row level security;
alter table public.price_sources enable row level security;
alter table public.price_history enable row level security;
alter table public.articles enable row level security;
alter table public.faq enable row level security;
alter table public.site_settings enable row level security;
alter table public.calculator_usage enable row level security;
alter table public.saved_calculations enable row level security;
alter table public.feedback enable row level security;
alter table public.admin_logs enable row level security;

create policy "Profiles are visible to their owner or admins"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy "Users update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));

create policy "Published categories are public"
  on public.categories for select to anon, authenticated using (is_published);
create policy "Admins manage categories"
  on public.categories for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Published calculators are public"
  on public.calculators for select to anon, authenticated using (status = 'published');
create policy "Admins manage calculators"
  on public.calculators for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Published prices are public"
  on public.price_data for select to anon, authenticated using (is_published);
create policy "Admins manage prices"
  on public.price_data for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Published sources are public"
  on public.price_sources for select to anon, authenticated using (is_published);
create policy "Admins manage sources"
  on public.price_sources for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "History for published prices is public"
  on public.price_history for select to anon, authenticated
  using (
    exists (
      select 1 from public.price_data
      where price_data.id = price_history.price_data_id and price_data.is_published
    )
  );
create policy "Admins manage price history"
  on public.price_history for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Published articles are public"
  on public.articles for select to anon, authenticated using (status = 'published');
create policy "Admins manage articles"
  on public.articles for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Published FAQs are public"
  on public.faq for select to anon, authenticated using (is_published);
create policy "Admins manage FAQs"
  on public.faq for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Public site settings are readable"
  on public.site_settings for select to anon, authenticated using (is_public);
create policy "Admins manage site settings"
  on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Usage can be recorded for the current visitor"
  on public.calculator_usage for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
create policy "Users see their own usage"
  on public.calculator_usage for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Admins manage usage"
  on public.calculator_usage for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Users manage their own saved calculations"
  on public.saved_calculations for all to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()))
  with check (user_id = (select auth.uid()) or (select public.is_admin()));

create policy "Feedback can be submitted by its owner or anonymously"
  on public.feedback for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));
create policy "Users see their own feedback"
  on public.feedback for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "Admins manage feedback"
  on public.feedback for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "Admins manage admin logs"
  on public.admin_logs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

grant select on public.categories, public.calculators, public.price_data,
  public.price_sources, public.price_history, public.articles, public.faq,
  public.site_settings to anon, authenticated;
grant insert, update, delete on public.categories, public.calculators,
  public.price_data, public.price_sources, public.price_history, public.articles,
  public.faq, public.site_settings to authenticated;
grant select, update (display_name, avatar_url, updated_at, role) on public.profiles to authenticated;
grant select, insert on public.calculator_usage to anon, authenticated;
grant update, delete on public.calculator_usage to authenticated;
grant select, insert, update, delete on public.saved_calculations to authenticated;
grant select, insert, update, delete on public.feedback to authenticated;
grant insert on public.feedback to anon;
grant select, insert on public.admin_logs to authenticated;
