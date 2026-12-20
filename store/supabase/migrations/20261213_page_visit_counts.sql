create table if not exists public.page_visit_counts (
  page_key text primary key check (page_key ~ '^[a-z0-9-]{1,80}$'),
  visit_count bigint not null default 0 check (visit_count >= 0)
);

alter table public.page_visit_counts enable row level security;

create or replace function public.record_page_visit(p_page_key text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_count bigint;
begin
  if p_page_key !~ '^[a-z0-9-]{1,80}$' then
    raise exception 'Invalid page key';
  end if;

  insert into public.page_visit_counts as counts (page_key, visit_count)
  values (p_page_key, 1)
  on conflict (page_key) do update
    set visit_count = counts.visit_count + 1
  returning visit_count into current_count;

  return current_count;
end;
$$;

revoke all on function public.record_page_visit(text) from public;
grant execute on function public.record_page_visit(text) to anon, authenticated;
