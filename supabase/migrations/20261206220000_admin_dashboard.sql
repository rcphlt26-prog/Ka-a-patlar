alter table public.articles
  add column if not exists seo_title text not null default '',
  add column if not exists seo_description text not null default '';

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  path text not null check (char_length(path) between 1 and 512 and left(path, 1) = '/'),
  user_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists page_views_created_at_idx
  on public.page_views (created_at desc);
create index if not exists page_views_path_created_at_idx
  on public.page_views (path, created_at desc);

alter table public.page_views enable row level security;

drop policy if exists "Page views can be recorded by the current visitor" on public.page_views;
create policy "Page views can be recorded by the current visitor"
  on public.page_views for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

drop policy if exists "Admins can read page views" on public.page_views;
create policy "Admins can read page views"
  on public.page_views for select to authenticated
  using ((select public.is_admin()));

grant select, insert on public.page_views to anon, authenticated;

create or replace function public.admin_dashboard_metrics()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Administrator privileges required.';
  end if;

  select jsonb_build_object(
    'total_calculations',
      (select count(*) from public.calculator_usage),
    'daily_usage',
      (
        select count(*)
        from public.calculator_usage
        where created_at >= (
          date_trunc('day', timezone('Europe/Istanbul', now()))
          at time zone 'Europe/Istanbul'
        )
      ),
    'monthly_usage',
      (
        select count(*)
        from public.calculator_usage
        where created_at >= (
          date_trunc('month', timezone('Europe/Istanbul', now()))
          at time zone 'Europe/Istanbul'
        )
      ),
    'top_tools',
      coalesce(
        (
          select jsonb_agg(
            jsonb_build_object(
              'calculator_id', usage.calculator_id,
              'slug', usage.slug,
              'title', usage.title,
              'uses', usage.uses
            )
            order by usage.uses desc, usage.title
          )
          from (
            select c.id as calculator_id, c.slug, c.title, count(*) as uses
            from public.calculator_usage cu
            join public.calculators c on c.id = cu.calculator_id
            group by c.id, c.slug, c.title
            order by count(*) desc, c.title
            limit 5
          ) as usage
        ),
        '[]'::jsonb
      ),
    'top_pages',
      coalesce(
        (
          select jsonb_agg(
            jsonb_build_object('path', pages.path, 'views', pages.views)
            order by pages.views desc, pages.path
          )
          from (
            select path, count(*) as views
            from public.page_views
            where created_at >= now() - interval '30 days'
            group by path
            order by count(*) desc, path
            limit 5
          ) as pages
        ),
        '[]'::jsonb
      )
  )
  into result;

  return result;
end;
$$;

revoke all on function public.admin_dashboard_metrics() from public;
grant execute on function public.admin_dashboard_metrics() to authenticated;
