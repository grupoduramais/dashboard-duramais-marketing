-- Leituras automáticas. Rode uma vez, no editor SQL do banco, depois de publicar as funções.
-- Troque os dois valores abaixo. O segundo é o mesmo que foi salvo como segredo CHAVE_AGENDAMENTO nas funções.
create extension if not exists pg_cron;
create extension if not exists pg_net;
select vault.create_secret('https://SEU-PROJETO.supabase.co', 'mos_url');
select vault.create_secret('COLE-AQUI-A-CHAVE-DE-AGENDAMENTO', 'mos_chave');

-- O horário do cron é em UTC: 10:54 e 10:50 são 7h54 e 7h50 em Fortaleza.
select cron.schedule('mos-instagram', '54 10 * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'mos_url') || '/functions/v1/instagram-sync',
    headers := jsonb_build_object('content-type', 'application/json',
      'x-chave-agendamento', (select decrypted_secret from vault.decrypted_secrets where name = 'mos_chave')),
    body := '{}'::jsonb, timeout_milliseconds := 120000)
$$);
select cron.schedule('mos-notion', '50 10 * * *', $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'mos_url') || '/functions/v1/notion-sync',
    headers := jsonb_build_object('content-type', 'application/json',
      'x-chave-agendamento', (select decrypted_secret from vault.decrypted_secrets where name = 'mos_chave')),
    body := '{}'::jsonb, timeout_milliseconds := 120000)
$$);
