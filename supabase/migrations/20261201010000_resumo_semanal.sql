-- Resumo semanal por e-mail.
--
-- 1) profiles.weekly_summary: o usuário escolhe receber (padrão: sim) e pode
--    desligar em Minha conta.
-- 2) private.cron_tokens: código aleatório que só o agendador (pg_cron) e a
--    edge function conhecem. A função recusa chamadas sem ele.
-- 3) Funções SECURITY DEFINER usadas pela edge function (só service_role
--    pode executar): checar o código e listar destinatários confirmados.
-- 4) Agendamento: toda segunda às 11:00 UTC (08:00 em Brasília).

alter table public.profiles
  add column if not exists weekly_summary boolean not null default true;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists private.cron_tokens (
  name text primary key,
  token text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
alter table private.cron_tokens enable row level security;
insert into private.cron_tokens (name) values ('resumo-semanal')
  on conflict (name) do nothing;

create or replace function public.cron_token_valido(p_name text, p_token text)
returns boolean
language sql
security definer
set search_path = private, public
as $$
  select exists (select 1 from private.cron_tokens where name = p_name and token = p_token);
$$;
revoke all on function public.cron_token_valido(text, text) from public, anon, authenticated;
grant execute on function public.cron_token_valido(text, text) to service_role;

create or replace function public.resumo_semanal_destinatarios(p_user_id uuid default null)
returns table (id uuid, email text, full_name text)
language sql
security definer
set search_path = public, auth
as $$
  select p.id, u.email::text, p.full_name
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.weekly_summary
    and u.email_confirmed_at is not null
    and (p_user_id is null or p.id = p_user_id)
    and exists (select 1 from public.indicators i where i.user_id = p.id);
$$;
revoke all on function public.resumo_semanal_destinatarios(uuid) from public, anon, authenticated;
grant execute on function public.resumo_semanal_destinatarios(uuid) to service_role;

-- Agendamento (precisa das extensões pg_cron e pg_net).
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('resumo-semanal')
  where exists (select 1 from cron.job where jobname = 'resumo-semanal');

select cron.schedule(
  'resumo-semanal',
  '0 11 * * 1',
  $$
  select net.http_post(
    url := 'https://pjtbosqolgykjgvzhsnh.supabase.co/functions/v1/resumo-semanal',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-token', (select token from private.cron_tokens where name = 'resumo-semanal')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
