-- =====================================================================
-- Supgest: proteção do plano Pro e do limite do plano grátis
--
-- Como aplicar: Supabase > SQL Editor > cole este arquivo inteiro > Run.
-- Pode ser executado mais de uma vez sem problema.
--
-- 1) Usuários logados (role "authenticated") NÃO conseguem mais alterar
--    plan, subscription_status, stripe_customer_id, stripe_subscription_id
--    nem email na tabela profiles. Só o webhook do Stripe (service_role)
--    e o próprio painel do Supabase (postgres) conseguem.
-- 2) Usuário do plano grátis não consegue criar mais de 2 indicadores,
--    mesmo chamando a API do Supabase diretamente.
-- =====================================================================


-- ---------- 1) Proteger colunas de plano/pagamento em profiles ----------

create or replace function public.protege_colunas_plano()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  -- Só restringe chamadas vindas do app (anon/authenticated).
  -- service_role (webhook) e postgres (painel/SQL Editor) passam livres.
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.plan                   := 'free';
    new.subscription_status    := null;
    new.stripe_customer_id     := null;
    new.stripe_subscription_id := null;
    new.email                  := auth.email();
  else
    new.plan                   := old.plan;
    new.subscription_status    := old.subscription_status;
    new.stripe_customer_id     := old.stripe_customer_id;
    new.stripe_subscription_id := old.stripe_subscription_id;
    new.email                  := old.email;
  end if;

  return new;
end;
$$;

drop trigger if exists protege_colunas_plano on public.profiles;
create trigger protege_colunas_plano
  before insert or update on public.profiles
  for each row execute function public.protege_colunas_plano();


-- ---------- 2) Limite de 2 indicadores no plano grátis ----------

create or replace function public.limite_indicadores_plano_gratis()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  plano_usuario text;
  total int;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;

  -- Ninguém cria indicador em nome de outro usuário
  if new.user_id is distinct from auth.uid() then
    raise exception 'Operação não permitida';
  end if;

  -- Evita burlar o limite com várias inserções simultâneas
  perform pg_advisory_xact_lock(hashtext(new.user_id::text));

  select plan into plano_usuario from public.profiles where id = new.user_id;

  if coalesce(plano_usuario, 'free') <> 'basic' then
    select count(*) into total from public.indicators where user_id = new.user_id;
    if total >= 2 then
      raise exception 'LIMITE_PLANO_GRATIS: o plano grátis permite apenas 2 indicadores';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists limite_indicadores_plano_gratis on public.indicators;
create trigger limite_indicadores_plano_gratis
  before insert on public.indicators
  for each row execute function public.limite_indicadores_plano_gratis();


-- ---------- Conferência (opcional) ----------
-- Confere se o RLS está ligado nas tabelas do app (todas devem dar "true"):
--   select relname, relrowsecurity from pg_class
--   where relname in ('profiles','indicators','actions','sub_tasks');
--
-- Lista as políticas existentes:
--   select tablename, policyname, cmd, qual, with_check
--   from pg_policies where schemaname = 'public';
