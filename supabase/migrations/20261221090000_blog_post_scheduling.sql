-- Persist scheduled publication times for the public blog CMS.
create extension if not exists pg_cron with schema pg_catalog;

alter table public.blog_posts
  add column if not exists scheduled_at timestamptz null;

create index if not exists idx_blog_posts_scheduled_at
  on public.blog_posts (scheduled_at)
  where published = false and scheduled_at is not null;

-- Publish due posts in the database, independent of an admin browser session.
create or replace function public.publish_due_blog_posts()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  published_count integer;
begin
  update public.blog_posts
  set published = true,
      published_at = scheduled_at,
      scheduled_at = null
  where published = false
    and scheduled_at is not null
    and scheduled_at <= now();

  get diagnostics published_count = row_count;
  return published_count;
end;
$$;

revoke all on function public.publish_due_blog_posts() from public, anon, authenticated;

-- Keep a single minute-level job if this migration is reapplied.
do $$
declare
  existing_job_id bigint;
begin
  select jobid into existing_job_id
  from cron.job
  where jobname = 'publish-due-blog-posts'
  limit 1;

  if existing_job_id is not null then
    perform cron.unschedule(existing_job_id);
  end if;

  perform cron.schedule(
    'publish-due-blog-posts',
    '* * * * *',
    'select public.publish_due_blog_posts();'
  );
end;
$$;
