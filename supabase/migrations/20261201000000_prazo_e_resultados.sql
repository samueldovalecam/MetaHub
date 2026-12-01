-- Prazo da meta e registro do resultado real dos indicadores.
--
-- 1) indicators.target_date: data em que a meta deve ser batida (opcional).
--    Com ela o app calcula se o indicador está no ritmo ou atrasado.
-- 2) indicator_measurements: valores reais lançados pelo usuário ao longo do
--    tempo. O "Atual" do indicador passa a ser o último registro; sem registros,
--    continua sendo valor inicial + ações concluídas (comportamento antigo).

alter table public.indicators
  add column if not exists target_date date;

create table if not exists public.indicator_measurements (
  id uuid primary key default gen_random_uuid(),
  indicator_id uuid not null references public.indicators(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  value numeric not null,
  measured_at date not null default current_date,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists indicator_measurements_indicator_idx
  on public.indicator_measurements (indicator_id, measured_at desc, created_at desc);

alter table public.indicator_measurements enable row level security;

-- Cada usuário só vê e altera os próprios registros, e só em indicadores dele.
drop policy if exists "medicoes_select_proprias" on public.indicator_measurements;
create policy "medicoes_select_proprias" on public.indicator_measurements
  for select using (user_id = auth.uid());

drop policy if exists "medicoes_insert_proprias" on public.indicator_measurements;
create policy "medicoes_insert_proprias" on public.indicator_measurements
  for insert with check (
    user_id = auth.uid()
    and exists (select 1 from public.indicators i where i.id = indicator_id and i.user_id = auth.uid())
  );

drop policy if exists "medicoes_update_proprias" on public.indicator_measurements;
create policy "medicoes_update_proprias" on public.indicator_measurements
  for update using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.indicators i where i.id = indicator_id and i.user_id = auth.uid())
  );

drop policy if exists "medicoes_delete_proprias" on public.indicator_measurements;
create policy "medicoes_delete_proprias" on public.indicator_measurements
  for delete using (user_id = auth.uid());

grant select, insert, update, delete on public.indicator_measurements to authenticated;
