-- =====================================================================
-- Supgest – Fase 0: correções de dados e integridade
-- Rodar DEPOIS de 20261129000000_protege_plano_e_limite.sql.
-- =====================================================================

-- 1) Perfis marcados como Pro sem assinatura no Stripe voltam para o grátis.
update public.profiles
set plan = 'free', updated_at = now()
where plan = 'basic' and stripe_subscription_id is null;

-- 2) Cria perfil para usuários antigos que ficaram sem (cadastros de antes do gatilho).
insert into public.profiles (id, email, full_name, phone, plan, whatsapp_notifications, updated_at)
select u.id, u.email, u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'phone', 'free', false, now()
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id);

-- 3) Excluir um usuário passa a apagar os dados dele (necessário para pedidos de exclusão – LGPD).
do $$
declare r record;
begin
  for r in
    select conrelid::regclass as tbl, conname, pg_get_constraintdef(oid) as def
    from pg_constraint
    where contype = 'f'
      and connamespace = 'public'::regnamespace
      and confrelid = 'auth.users'::regclass
      and confdeltype <> 'c'
  loop
    execute format('alter table %s drop constraint %I, add constraint %I %s on delete cascade',
                   r.tbl, r.conname, r.conname, r.def);
  end loop;
end $$;
