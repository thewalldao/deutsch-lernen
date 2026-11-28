-- Hallo Deutsch: lưu tiến độ học theo tài khoản.
-- Chạy một lần trong Supabase: SQL Editor → New query → dán toàn bộ file này → Run.

-- Mỗi người dùng một dòng, chứa toàn bộ tiến độ dạng JSON (giống dữ liệu localStorage).
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint progress_size check (pg_column_size(data) < 262144) -- tối đa ~256 KB mỗi người
);

-- Chỉ chủ tài khoản đọc/ghi được dòng của mình.
alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
drop policy if exists "progress_insert_own" on public.progress;
drop policy if exists "progress_update_own" on public.progress;
create policy "progress_select_own" on public.progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "progress_insert_own" on public.progress for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "progress_update_own" on public.progress for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon;
grant select, insert, update on public.progress to authenticated;

-- Người dùng tự xóa tài khoản (xóa luôn tiến độ nhờ "on delete cascade").
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
