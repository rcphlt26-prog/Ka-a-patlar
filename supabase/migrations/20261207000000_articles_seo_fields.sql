alter table public.articles
  add column if not exists seo_title text not null default '',
  add column if not exists seo_description text not null default '';
