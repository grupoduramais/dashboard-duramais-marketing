-- Confere as regras de acesso. Cada verificação que falha interrompe o teste.
insert into auth.users values
  ('00000000-0000-0000-0000-000000000001', 'gestor@exemplo.com', now()),
  ('00000000-0000-0000-0000-000000000002', 'fora@exemplo.com', now()),
  ('00000000-0000-0000-0000-000000000003', 'eduarda@exemplo.com', null);
update public.people set email = 'Gestor@exemplo.com' where id = 'julio';
update public.people set email = 'eduarda@exemplo.com' where id = 'eduarda';

create function pg_temp.negado(cmd text) returns void language plpgsql as $$
begin
  begin execute cmd; exception when insufficient_privilege or check_violation then return; end;
  raise exception 'deveria ter sido negado: %', cmd;
end $$;
create function pg_temp.confere(ok boolean, o_que text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'falhou: %', o_que; end if; end $$;

set role anon;
select pg_temp.negado('select * from public.tasks');
select pg_temp.negado('select public.meu_acesso()');
reset role;

set role authenticated;
-- logado, mas fora da equipe
set teste.uid = '00000000-0000-0000-0000-000000000002';
select pg_temp.confere(public.meu_acesso() is null, 'quem é de fora não tem acesso');
select pg_temp.confere((select count(*) from public.companies) = 0, 'quem é de fora não lê');
select pg_temp.negado($$insert into public.tasks (title) values ('x')$$);
-- cadastrado, mas com e-mail não confirmado
set teste.uid = '00000000-0000-0000-0000-000000000003';
select pg_temp.confere(public.meu_acesso() is null, 'e-mail não confirmado não tem acesso');
-- da equipe
set teste.uid = '00000000-0000-0000-0000-000000000001';
select pg_temp.confere(public.meu_acesso() = 'Júlio', 'gestor tem acesso');
select pg_temp.confere((select count(*) from public.companies) = 9, 'gestor lê as empresas');
insert into public.tasks (id, title, updated_at) values ('t1', 'Teste', '2020-01-01');
update public.tasks set status = 'done' where id = 't1';
select pg_temp.confere((select updated_at > now() - interval '1 minute' from public.tasks where id = 't1'), 'data de alteração');
select pg_temp.negado($$insert into public.tasks (title, status) values ('x', 'inventado')$$);
insert into public.logs (action, by) values ('criou', 'Júlio');
select pg_temp.negado('delete from public.logs');
select pg_temp.negado($$update public.logs set action = 'x'$$);
update public.people set role = 'Analista' where id = 'eduarda';
select pg_temp.negado($$update public.people set email = 'fora@exemplo.com' where id = 'eduarda'$$);
select pg_temp.negado($$update public.people set manager = true where id = 'eduarda'$$);
insert into public.kpi_values (id, v) values ('nps__2027-03__all', 60);
select pg_temp.confere((select kpi = 'nps' and month = '2027-03' and company is null from public.kpi_values), 'partes do indicador');
insert into storage.objects (bucket_id, name) values ('artes', 'a.png');
select pg_temp.negado($$insert into storage.objects (bucket_id, name) values ('miniaturas', 'a.jpg')$$);
reset role;
select pg_temp.confere((select count(*) from pg_publication_tables where pubname = 'supabase_realtime') = 18, 'tempo real nas 18 tabelas');
select 'regras conferidas' as resultado;
