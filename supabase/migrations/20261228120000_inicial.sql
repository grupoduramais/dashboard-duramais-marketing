-- DuraMais Marketing OS: tabelas, regras de acesso, tempo real e pastas de arquivos.
-- Só entra quem tem o e-mail cadastrado em public.people. Visitantes sem login não leem nada.

create table public.companies (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  "order" int not null default 999,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.people (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  role text not null default '',
  email text,
  manager boolean not null default false,
  "order" int not null default 999,
  active boolean not null default true,
  removed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index people_email on public.people (lower(email));

create table public.tasks (
  id text primary key default gen_random_uuid()::text,
  code text not null default '',
  title text not null default '',
  description text not null default '',
  company_id text references public.companies on delete set null,
  assignee_id text references public.people on delete set null,
  requester text not null default '',
  category text not null default '',
  project text not null default '',
  start date,
  due date,
  priority text not null default 'media' check (priority in ('critica', 'alta', 'media', 'baixa')),
  status text not null default 'inbox'
    check (status in ('inbox', 'plan', 'todo', 'doing', 'waiting', 'review', 'approval', 'done', 'canceled')),
  needs_approval boolean not null default false,
  notes text not null default '',
  links text not null default '',
  effort numeric,
  spent numeric,
  checklist jsonb not null default '[]',
  comments jsonb not null default '[]',
  source text not null default 'manual',
  notion_url text,
  n_status text,
  n_due date,
  n_title text,
  done_at timestamptz,
  archived boolean not null default false,
  deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.logs (
  id text primary key default gen_random_uuid()::text,
  at timestamptz not null default now(),
  by text not null default '',
  action text not null,
  changes jsonb,
  code text not null default '',
  task_id text,
  title text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index logs_tarefa on public.logs (task_id, at desc);
create index logs_data on public.logs (at desc);

-- uma linha por dia: o id é a data
create table public.notes (
  id text primary key check (id ~ '^\d{4}-\d{2}-\d{2}$'),
  text text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.calendar_actions (
  id text primary key default gen_random_uuid()::text,
  t text not null,
  s date,
  e date,
  m int not null check (m between 1 and 12),
  co text[] not null default '{}',
  ty text[] not null default '{}',
  ch text[] not null default '{}',
  tm text[] not null default '{}',
  ph text not null default '',
  ap boolean not null default false,
  cc text not null default '',
  fo text not null default '',
  pu text not null default '',
  kpi text not null default '',
  d text not null default '',
  st text not null default 'Aguardando planejamento estratégico',
  task text,
  notion_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- ids usados: m12 (mensal por empresa), annual (série anual) e plan (metas)
create table public.revenue (
  id text primary key,
  data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- id: indicador__AAAA-MM__empresa (ou "all" para o Grupo)
create table public.kpi_values (
  id text primary key,
  kpi text generated always as (split_part(id, '__', 1)) stored,
  month text generated always as (split_part(id, '__', 2)) stored,
  company text generated always as (nullif(split_part(id, '__', 3), 'all')) stored,
  v numeric,
  obs text not null default '',
  at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- id: indicador__empresa (ou "all" para o Grupo)
create table public.kpi_targets (
  id text primary key,
  kpi text generated always as (split_part(id, '__', 1)) stored,
  company text generated always as (nullif(split_part(id, '__', 2), 'all')) stored,
  meta numeric,
  at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.projects (
  id text primary key,
  status text not null default '',
  facts jsonb not null default '[]',
  tl jsonb not null default '[]',
  "dec" jsonb not null default '[]',
  ac jsonb not null default '[]',
  mk jsonb not null default '[]',
  clip jsonb not null default '[]',
  notes text not null default '',
  notion text not null default '',
  texts jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.social (
  id text primary key default gen_random_uuid()::text,
  t text not null default '',
  co text references public.companies on delete set null,
  st text not null default 'ideia' check (st in ('ideia', 'prod', 'rev', 'aprov', 'agend', 'pub', 'espera')),
  fo text not null default '',
  pil text,
  resp text references public.people on delete set null,
  plan date,
  sched text check (sched ~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}'), -- dia e hora de Fortaleza
  pub date,
  ts timestamptz,
  net text[] not null default '{}',
  rot text not null default '',
  leg text not null default '',
  notes text not null default '',
  arts jsonb not null default '[]',
  comms jsonb not null default '[]',
  hist jsonb not null default '[]',
  task text,
  views bigint,
  reach bigint,
  likes bigint,
  comments bigint,
  shares bigint,
  saves bigint,
  eng bigint,
  link text not null default '',
  caption text not null default '',
  src text,
  ig_id text,
  ig_sched boolean not null default false,
  matched_to text,
  matched_auto boolean not null default false,
  rej text[] not null default '{}',
  thumb text,
  n_url text,
  n_st text,
  n_plan date,
  n_t text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.profiles (
  id text primary key default gen_random_uuid()::text,
  co text references public.companies on delete cascade,
  net text not null default 'Instagram',
  handle text not null default '',
  url text not null default '',
  ig_id text check (ig_id ~ '^\d+$'),
  followers bigint,
  fhist jsonb not null default '[]',
  freq int not null default 3,
  last date,
  active boolean not null default true,
  active_hours text not null default '',
  demo jsonb not null default '{}',
  demo_at date,
  last_sync timestamptz,
  recent int,
  avg_eng numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.social_news (
  id text primary key default gen_random_uuid()::text,
  kind text not null default '',
  co text,
  text text not null default '',
  link text not null default '',
  at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.shoots (
  id text primary key default gen_random_uuid()::text,
  tema text not null default '',
  pessoa text not null default '',
  co text,
  d date,
  h text not null default '',
  local text not null default '',
  part text not null default '',
  rot text not null default '',
  links text[] not null default '{}',
  st text not null default 'agendada',
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.meetings (
  id text primary key default gen_random_uuid()::text,
  t text not null default '',
  d date,
  h text not null default '',
  ty text not null default '',
  co text,
  part text not null default '',
  loc text not null default '',
  pauta text not null default '',
  ata text not null default '',
  "dec" text not null default '',
  acts jsonb not null default '[]',
  st text not null default 'agendada',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.competitors (
  id text primary key default gen_random_uuid()::text,
  co text,
  n text not null default '',
  h text not null default '',
  net text not null default 'Instagram',
  f bigint,
  p numeric,
  e numeric,
  d date,
  src text not null default '',
  o text not null default '',
  posts jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.feed_previews (
  id text primary key default gen_random_uuid()::text,
  co text,
  ids text[] not null default '{}',
  name text not null default '',
  at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.messages (
  id text primary key default gen_random_uuid()::text,
  role text not null check (role in ('user', 'assistant')),
  text text not null default '',
  actions jsonb not null default '[]',
  at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- quem tem acesso ----------
-- Nome da pessoa da equipe que está logada, ou null se o e-mail não estiver liberado.
create function public.meu_acesso() returns text
language sql stable security definer set search_path = '' as $$
  select p.name
  from auth.users u
  join public.people p on lower(p.email) = lower(u.email)
  where u.id = (select auth.uid()) and u.email_confirmed_at is not null and p.active and not p.removed
  limit 1
$$;
revoke execute on function public.meu_acesso() from public, anon;
grant execute on function public.meu_acesso() to authenticated, service_role;

create function public.marca_alteracao() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['companies', 'people', 'tasks', 'logs', 'notes', 'calendar_actions', 'revenue', 'kpi_values',
    'kpi_targets', 'projects', 'social', 'profiles', 'social_news', 'shoots', 'meetings', 'competitors',
    'feed_previews', 'messages']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('grant select, insert on public.%I to authenticated', t);
    execute format('create policy equipe_le on public.%I for select to authenticated
      using ((select public.meu_acesso()) is not null)', t);
    execute format('create policy equipe_cria on public.%I for insert to authenticated
      with check ((select public.meu_acesso()) is not null)', t);
    execute format('create trigger alteracao before update on public.%I
      for each row execute function public.marca_alteracao()', t);
    -- o histórico só recebe linhas novas: ninguém altera nem apaga pelo app
    if t <> 'logs' then
      execute format('grant update, delete on public.%I to authenticated', t);
      execute format('create policy equipe_altera on public.%I for update to authenticated
        using ((select public.meu_acesso()) is not null) with check ((select public.meu_acesso()) is not null)', t);
      execute format('create policy equipe_apaga on public.%I for delete to authenticated
        using ((select public.meu_acesso()) is not null)', t);
    end if;
    execute format('alter publication supabase_realtime add table public.%I', t);
  end loop;
end $$;

-- O e-mail libera o acesso: só muda pelo painel do banco, nunca pelo app.
revoke insert, update, delete on public.people from authenticated;
grant insert (id, name, role, "order", active, removed), update (id, name, role, "order", active, removed, updated_at)
  on public.people to authenticated;

-- ---------- arquivos ----------
insert into storage.buckets (id, name, public, file_size_limit)
values ('artes', 'artes', false, 52428800), ('miniaturas', 'miniaturas', false, 1048576);
create policy equipe_ve_arquivos on storage.objects for select to authenticated
  using (bucket_id in ('artes', 'miniaturas') and (select public.meu_acesso()) is not null);
create policy equipe_envia_artes on storage.objects for insert to authenticated
  with check (bucket_id = 'artes' and (select public.meu_acesso()) is not null);

-- ---------- dados iniciais ----------
insert into public.companies (id, name, "order") values
  ('conpel', 'Conpel', 1), ('embalagens', 'DuraMais Embalagens', 2), ('recicla', 'DuraMais Recicla', 3),
  ('transportes', 'DuraMais Transportes', 4), ('grupo', 'Grupo DuraMais', 5), ('stamp', 'Stamp', 6),
  ('grafica', 'Gráfica DuraMais', 7), ('vinco', 'Vinco', 8), ('shop', 'DuraMaisShop', 9);
insert into public.people (id, name, role, manager, "order") values
  ('julio', 'Júlio', 'Gestor de Marketing', true, 1), ('eduarda', 'Eduarda', '', false, 2);
