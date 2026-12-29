-- Daily Focus: Supabase 테이블 + 보안 규칙(RLS)
-- 사용법: Supabase 대시보드 → SQL Editor → New query → 이 파일 내용 전체를 붙여넣고 Run.
-- 여러 번 실행해도 안전하다.

-- 사용자 1명당 1행. 할 일 목록 전체를 JSON 한 덩어리로 저장한다.
create table if not exists public.todo_docs (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{"version":1,"todos":[]}'::jsonb,
  updated_at timestamptz not null default now()
);

-- RLS: 로그인한 본인의 행만 읽고 쓸 수 있다. (다른 가족/사용자의 데이터는 보이지 않음)
alter table public.todo_docs enable row level security;

drop policy if exists "본인 데이터 조회" on public.todo_docs;
create policy "본인 데이터 조회" on public.todo_docs
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "본인 데이터 생성" on public.todo_docs;
create policy "본인 데이터 생성" on public.todo_docs
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "본인 데이터 수정" on public.todo_docs;
create policy "본인 데이터 수정" on public.todo_docs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- 자동 접속(GitHub Actions) 기록. 항상 1행만 두고 마지막 접속 시각·횟수·호출한 곳을 덮어쓴다.
create table if not exists public.keepalive_log (
  id           smallint primary key default 1 check (id = 1),
  last_ping_at timestamptz not null default now(),
  ping_count   bigint not null default 0,
  last_source  text
);

-- 정책 없이 RLS만 켜고 권한도 회수해, 앱 사용자는 이 테이블을 직접 읽거나 쓸 수 없다. 아래 함수로만 기록된다.
alter table public.keepalive_log enable row level security;
revoke all on table public.keepalive_log from anon, authenticated;

-- 예전 버전(인자 없는 함수)이 남아 있으면 호출이 모호해지므로 지운다.
drop function if exists public.keepalive();

-- 자동 접속용 함수. 로그인 없이 호출할 수 있지만 접속 기록만 남기고 'ok' 외에는 아무 데이터도 돌려주지 않는다.
-- 실제 DB 쓰기를 한 번 실행시켜 "활동 중인 프로젝트"로 인식되게 하는 것이 목적이다.
-- security definer: 호출한 사람에게 테이블 권한이 없어도 기록할 수 있게 한다.
create or replace function public.keepalive(p_source text default 'unknown')
returns text
language sql
security definer
set search_path = ''
as $$
  insert into public.keepalive_log (id, last_ping_at, ping_count, last_source)
  values (1, now(), 1, left(p_source, 20))
  on conflict (id) do update
    set last_ping_at = now(),
        ping_count   = public.keepalive_log.ping_count + 1,
        last_source  = excluded.last_source;
  select 'ok'::text;
$$;

revoke execute on function public.keepalive(text) from public;
grant execute on function public.keepalive(text) to anon, authenticated, service_role;
