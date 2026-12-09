-- Supgest: conferir resultado (PDCA) e tarefa sem peso zero.

-- 1) Quando o dono conferiu o resultado depois de fazer todas as tarefas.
alter table public.indicators
  add column if not exists resultado_conferido_em timestamptz;

-- 2) Tarefa com peso zero não ajuda a meta. NOT VALID: vale para novas
--    tarefas e edições; as antigas com zero continuam até alguém editar.
alter table public.actions
  drop constraint if exists actions_contribution_nao_zero;
alter table public.actions
  add constraint actions_contribution_nao_zero check (contribution <> 0) not valid;
