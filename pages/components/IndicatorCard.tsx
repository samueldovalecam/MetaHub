
import React, { useState, useRef, useEffect } from 'react';
import { Indicator } from '../types';
import { ActionItemComponent } from './ActionItemComponent';
import { parseDateOnly, startOfToday } from '../lib/dates';
import { formatIndicatorValue } from '../lib/format';
import { getIndicatorPace, PaceStatus } from '../lib/indicatorStatus';
import { needsHelp } from '../lib/diagnosis';
import { GoalHelpModal } from './GoalHelpModal';
import { MoreVertical, CirclePlus, ChevronRight, Calendar, Hash, Trash2, Edit2, AlignLeft, User, LineChart, Flag, LifeBuoy, AlertCircle } from 'lucide-react';

const COR_BARRA: Record<PaceStatus, string> = {
  'sem-prazo': 'bg-blue-600',
  batida: 'bg-green-500',
  'no-ritmo': 'bg-blue-600',
  abaixo: 'bg-amber-500',
  vencido: 'bg-red-500',
};

const STATUS_ESTILO: Record<PaceStatus, string> = {
  'sem-prazo': '',
  batida: 'bg-green-50 text-green-700',
  'no-ritmo': 'bg-green-50 text-green-700',
  abaixo: 'bg-amber-50 text-amber-800',
  vencido: 'bg-red-50 text-red-700',
};

interface IndicatorCardProps {
  indicator: Indicator;
  onAddAction: (indicatorId: string, title: string, responsible: string, contribution: number, deadline?: string, description?: string) => void;
  onEditAction: (indicatorId: string, actionId: string, title: string, responsible: string, contribution: number, deadline?: string, description?: string) => void;
  onToggleAction: (indicatorId: string, actionId: string) => void;
  onAddSubTask: (indicatorId: string, actionId: string, title: string, responsible: string, deadline?: string) => void;
  onEditSubTask: (indicatorId: string, actionId: string, subTaskId: string, title: string, responsible: string, deadline?: string) => void;
  onToggleSubTask: (indicatorId: string, actionId: string, subTaskId: string) => void;
  onDelete: (indicatorId: string) => void;
  onEdit: (indicatorId: string) => void;
  onDeleteAction: (indicatorId: string, actionId: string) => void;
  onDeleteSubTask: (indicatorId: string, actionId: string, subTaskId: string) => void;
  onRegisterResult: (indicatorId: string) => void;
}

export const IndicatorCard: React.FC<IndicatorCardProps> = ({
  indicator,
  onAddAction,
  onEditAction,
  onToggleAction,
  onAddSubTask,
  onEditSubTask,
  onToggleSubTask,
  onDelete,
  onEdit,
  onDeleteAction,
  onDeleteSubTask,
  onRegisterResult
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newActionTitle, setNewActionTitle] = useState('');
  const [newActionDesc, setNewActionDesc] = useState('');
  const [newActionResponsible, setNewActionResponsible] = useState('');
  const [contribution, setContribution] = useState('');
  const [deadline, setDeadline] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newActionTitle.trim() && newActionResponsible.trim() && contribution && deadline) {
      onAddAction(indicator.id, newActionTitle, newActionResponsible, Number(contribution), deadline, newActionDesc || undefined);
      setNewActionTitle('');
      setNewActionDesc('');
      setNewActionResponsible('');
      setContribution('');
      setDeadline('');
      setIsAdding(false);
    }
  };

  const formatValue = (val: number) => formatIndicatorValue(val, indicator.unit);

  const diff = indicator.targetValue - indicator.currentValue;
  // +1 para metas de aumentar (faturamento), -1 para metas de reduzir (custos).
  const direcao = indicator.targetValue >= indicator.initialValue ? 1 : -1;
  const faltaParaMeta = Math.max(diff * direcao, 0);
  const pace = getIndicatorPace(indicator);
  const temResultado = indicator.measurements.length > 0;
  const ultimoResultado = indicator.measurements[0];
  const temAcoesConcluidas = indicator.actions.some(a => a.completed);
  // Resultado real abaixo do que as ações concluídas previam: o plano não está funcionando.
  const realAbaixoDoPrevisto =
    temResultado && temAcoesConcluidas && (indicator.plannedValue - indicator.currentValue) * direcao > 0;
  const hasActions = indicator.actions.length > 0;

  // Calculate total contribution from PENDING actions only
  const pendingContribution = indicator.actions
    .filter(a => !a.completed)
    .reduce((sum, action) => sum + action.contribution, 0);

  // Missing planned is the gap (diff) minus what we have planned (pending)
  // If diff is 5 and we have 3 pending, missing is 2.
  // Em metas de reduzir, diff e contribuições são negativos: compara na direção da meta.
  const missingPlanned = (diff - pendingContribution) * direcao;
  const isUnderPlanned = missingPlanned > 0;

  const dataPrazo = pace.prazo
    ? parseDateOnly(pace.prazo).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')
    : '';
  // Frase que explica a situação. A meta é consequência das tarefas: se as tarefas
  // até hoje foram feitas e o número não veio, o que cada uma traz foi calculado a mais.
  const hojeDia = startOfToday().getTime();
  const tarefasVencidas = indicator.actions.filter(a => a.deadline && parseDateOnly(a.deadline).getTime() < hojeDia);
  const vencidasPendentes = tarefasVencidas.filter(a => !a.completed).length;
  const todasFeitas = hasActions && indicator.actions.every(a => a.completed);
  let fraseRitmo: string | null = null;
  if (pace.status === 'abaixo') {
    const esperado = pace.expectedNow !== undefined ? formatValue(pace.expectedNow) : '';
    if (!pace.ritmoPeloPlano) {
      fraseRitmo = `Atrasado: para bater a meta no prazo, hoje já deveria estar em ${esperado}`;
    } else if (vencidasPendentes > 0) {
      fraseRitmo = `Abaixo do plano: com as tarefas até hoje, deveria estar em ${esperado}. Falta fazer ${vencidasPendentes === 1 ? '1 tarefa atrasada' : `${vencidasPendentes} tarefas atrasadas`}`;
    } else {
      fraseRitmo = `As tarefas até hoje foram feitas, mas deveria estar em ${esperado}. Talvez o quanto cada tarefa traz tenha sido calculado a mais`;
    }
  } else if (pace.status === 'no-ritmo') {
    fraseRitmo = pace.ritmoPeloPlano
      ? 'Dentro do plano: as tarefas até hoje trouxeram o esperado'
      : 'No ritmo certo para bater a meta no prazo';
  } else if (pace.status === 'vencido') {
    fraseRitmo = todasFeitas
      ? 'Todas as tarefas foram feitas, mas a meta não veio: o quanto cada tarefa trazia foi calculado a mais'
      : 'O prazo acabou com tarefas por fazer e a meta não foi alcançada';
  } else if (pace.status === 'batida') {
    fraseRitmo = 'Meta batida!';
  }

  const progressoPct =Math.round(Math.min(Math.max(pace.progress, 0), 1) * 100);
  // Um aviso curto só, quando algo precisa de atenção (o detalhe fica em "Ver o que fazer").
  const hojeMs = startOfToday().getTime();
  const temAtrasada = indicator.actions.some(
    a => !a.completed && a.deadline && parseDateOnly(a.deadline).getTime() < hojeMs
  );
  let avisoCurto: string | null = null;
  if (needsHelp(indicator)) {
    if (!hasActions) avisoCurto = 'Nenhuma tarefa anotada ainda';
    else if (realAbaixoDoPrevisto) avisoCurto = 'Resultado abaixo do esperado';
    else if (temAtrasada) avisoCurto = 'Tem tarefa atrasada';
    else if (isUnderPlanned) avisoCurto = `Faltam ${formatValue(missingPlanned)} em tarefas`;
    // Atraso só pelo prazo já aparece na frase do ritmo, logo acima.
  }
  // Prazo definido à mão, mas alguma tarefa pendente termina depois dele.
  const tarefaDepoisDoPrazo = !!indicator.targetDate && indicator.actions.some(
    a => !a.completed && a.deadline && a.deadline > indicator.targetDate!
  );
  if (!avisoCurto && tarefaDepoisDoPrazo) avisoCurto = 'Tem tarefa que termina depois do prazo';
  // Atrasado ou prazo vencido: a frase do ritmo já explica e leva para "Ver o que fazer".
  if (pace.status === 'abaixo' || pace.status === 'vencido') avisoCurto = null;

  const renderAcao = (action: Indicator['actions'][number]) => (
    <ActionItemComponent
      key={action.id}
      action={action}
      unit={indicator.unit}
      onToggleAction={(actId) => onToggleAction(indicator.id, actId)}
      onEditAction={(actId, title, responsible, contribution, dl, description) => onEditAction(indicator.id, actId, title, responsible, contribution, dl, description)}
      onAddSubTask={(actId, title, responsible, dl) => onAddSubTask(indicator.id, actId, title, responsible, dl)}
      onEditSubTask={(actId, subId, title, responsible, dl) => onEditSubTask(indicator.id, actId, subId, title, responsible, dl)}
      onToggleSubTask={(actId, subId) => onToggleSubTask(indicator.id, actId, subId)}
      onDeleteAction={(actId) => onDeleteAction(indicator.id, actId)}
      onDeleteSubTask={(actId, subId) => onDeleteSubTask(indicator.id, actId, subId)}
    />
  );

  // Tarefas pendentes em ordem de data, agrupadas por dia (Atrasadas, Hoje, Amanhã...).
  const gruposPendentes = (() => {
    const hoje = startOfToday().getTime();
    const amanha = hoje + 86400000;
    const pendentes = [...indicator.actions.filter(a => !a.completed)].sort((a, b) => {
      const tA = a.deadline ? parseDateOnly(a.deadline).getTime() : Infinity;
      const tB = b.deadline ? parseDateOnly(b.deadline).getTime() : Infinity;
      return tA - tB;
    });
    const grupos: { title: string; actions: typeof pendentes }[] = [];
    pendentes.forEach(action => {
      let title = 'Sem data';
      if (action.deadline) {
        const t = parseDateOnly(action.deadline).getTime();
        if (t < hoje) title = 'Atrasadas';
        else if (t === hoje) title = 'Hoje';
        else if (t === amanha) title = 'Amanhã';
        else title = parseDateOnly(action.deadline).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
      }
      const ultimo = grupos[grupos.length - 1];
      if (ultimo && ultimo.title === title) ultimo.actions.push(action);
      else grupos.push({ title, actions: [action] });
    });
    return grupos;
  })();
  const concluidas = indicator.actions.filter(a => a.completed);

  return (
    <>
    <GoalHelpModal
      indicator={showHelp ? indicator : null}
      onClose={() => setShowHelp(false)}
      onPlanAction={() => setIsAdding(true)}
      onRegisterResult={() => onRegisterResult(indicator.id)}
    />
    <div
      data-indicator-id={indicator.id}
      className="w-[calc(100vw-2.25rem)] sm:w-[360px] shrink-0 self-start max-h-full flex flex-col bg-white rounded-xl border border-gray-200 mx-1.5 sm:mx-2 overflow-hidden snap-start"
    >
      {/* Cabeçalho: nome, menu e o número do objetivo */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-medium text-gray-900 leading-snug truncate" title={indicator.title}>
              {indicator.title}
            </h3>
            {indicator.description && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2" title={indicator.description}>
                {indicator.description}
              </p>
            )}
          </div>

          <div className="relative -mr-1.5" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Opções do objetivo"
              className="text-gray-500 hover:bg-gray-100 p-1.5 rounded-full transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20">
                <button
                  onClick={() => { onEdit(indicator.id); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Edit2 className="w-4 h-4 text-gray-500" /> Editar objetivo
                </button>
                <button
                  onClick={() => { onRegisterResult(indicator.id); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <LineChart className="w-4 h-4 text-gray-500" /> Anotar resultado
                </button>
                <button
                  onClick={() => { setShowHelp(true); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <LifeBuoy className="w-4 h-4 text-gray-500" /> O que fazer?
                </button>
                <button
                  onClick={() => { onDelete(indicator.id); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Progresso numa linha só */}
        <div className="mt-3">
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="text-gray-900 truncate">
              <span className="text-xl font-semibold" title="Resultado atual">{formatValue(indicator.currentValue)}</span>
              <span className="text-gray-500"> de {formatValue(indicator.targetValue)}</span>
            </span>
            <button
              type="button"
              onClick={() => onRegisterResult(indicator.id)}
              className="shrink-0 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-full px-2 py-1 -mr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              title={temResultado
                ? `Último resultado anotado em ${parseDateOnly(ultimoResultado.measuredAt).toLocaleDateString('pt-BR')}`
                : 'Ainda sem resultado anotado: o número é estimado pelas tarefas feitas'}
            >
              Anotar resultado
            </button>
          </div>
          <div className="mt-2 h-1 rounded-full bg-gray-100 overflow-hidden">
            <div className={`h-full rounded-full ${COR_BARRA[pace.status]}`} style={{ width: `${progressoPct}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
            <span>{faltaParaMeta > 0 ? `Faltam ${formatValue(faltaParaMeta)}` : 'Meta alcançada'}</span>
            <span aria-hidden>·</span>
            {pace.status === 'sem-prazo' ? (
              <button
                type="button"
                onClick={() => onEdit(indicator.id)}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-gray-300 px-2 py-0.5 text-gray-500 hover:text-blue-600 hover:border-blue-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <Flag className="w-3 h-3" /> Definir prazo
              </button>
            ) : pace.prazo ? (
              <button
                type="button"
                onClick={() => onEdit(indicator.id)}
                className="inline-flex items-center gap-1 rounded hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                title={pace.prazoPelasTarefas ? 'Sem prazo definido: vale a data da última tarefa. Clique para definir outro.' : 'Mudar o prazo'}
              >
                <Flag className="w-3 h-3 shrink-0" />
                {pace.status === 'vencido'
                  ? `prazo acabou em ${dataPrazo}`
                  : `prazo ${pace.prazoPelasTarefas ? 'pela última tarefa: ' : ''}${dataPrazo} (${pace.daysLeft === 0 ? 'hoje' : `faltam ${pace.daysLeft} dia${pace.daysLeft === 1 ? '' : 's'}`})`}
              </button>
            ) : null}
          </div>

          {/* Comparação com o ritmo: onde deveria estar hoje para chegar na meta no prazo */}
          {fraseRitmo && (
            (pace.status === 'abaixo' || pace.status === 'vencido') && !avisoCurto ? (
              <button
                type="button"
                onClick={() => setShowHelp(true)}
                className={`mt-1.5 text-left rounded-md px-2 py-1 text-xs hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${STATUS_ESTILO[pace.status]}`}
              >
                {fraseRitmo}. <span className="font-semibold underline underline-offset-2">Ver o que fazer</span>
              </button>
            ) : (
              <p className={`mt-1.5 rounded-md px-2 py-1 text-xs ${STATUS_ESTILO[pace.status]}`}>
                {fraseRitmo}
              </p>
            )
          )}
        </div>

        {/* Um único aviso curto; o detalhe fica na janela de ajuda */}
        {avisoCurto && (
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="mt-2 -mx-2 w-[calc(100%+1rem)] flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-amber-800 hover:bg-amber-50 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
            <span className="truncate flex-1">{avisoCurto}</span>
            <span className="font-medium shrink-0 underline-offset-2 hover:underline">Ver o que fazer</span>
          </button>
        )}
      </div>

      {/* Adicionar tarefa */}
      <div className="px-2">
        {isAdding ? (
          <form onSubmit={handleSubmit} className="mx-1 my-1 rounded-lg border border-gray-200 p-3 space-y-2.5 shadow-sm">
            <input
              type="text"
              autoFocus
              required
              placeholder="O que vai ser feito?"
              className="w-full text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
              value={newActionTitle}
              onChange={(e) => setNewActionTitle(e.target.value)}
            />
            <label className="flex items-center gap-2">
              <AlignLeft className="w-4 h-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Detalhes (opcional)" className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none" value={newActionDesc} onChange={(e) => setNewActionDesc(e.target.value)} />
            </label>
            <label className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400 shrink-0" />
              <input type="text" required placeholder="Quem faz?" className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none" value={newActionResponsible} onChange={(e) => setNewActionResponsible(e.target.value)} />
            </label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 flex-1 min-w-0">
                <Hash className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="number"
                  step="any"
                  required
                  placeholder={indicator.unit === 'currency' ? 'Quanto traz (R$)' : 'Quanto traz'}
                  className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                />
              </label>
              <label className="flex items-center gap-2 flex-1 min-w-0">
                <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                <input type="date" required className="w-full text-sm text-gray-600 focus:outline-none" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </label>
            </div>
            <div className="flex justify-end gap-1 pt-1">
              <button type="button" onClick={() => setIsAdding(false)} className="text-sm text-gray-600 px-3 py-1.5 rounded-full hover:bg-gray-100">
                Cancelar
              </button>
              <button type="submit" className="text-sm font-medium text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-50">
                Adicionar
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-3 w-full px-2 py-2.5 rounded-lg text-left text-sm font-medium text-blue-600 hover:bg-blue-50/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <CirclePlus className="w-5 h-5" strokeWidth={1.75} />
            Adicionar tarefa
          </button>
        )}
      </div>

      {/* Lista de tarefas */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-3 custom-scrollbar">
        {hasActions ? (
          <>
            {gruposPendentes.map(group => (
              <div key={group.title} className="mt-2">
                <h4 className={`px-1 pt-1 pb-0.5 text-xs font-medium ${group.title === 'Atrasadas' ? 'text-red-600' : 'text-gray-500'}`}>
                  {group.title}
                </h4>
                {group.actions.map(renderAcao)}
              </div>
            ))}

            {concluidas.length > 0 && (
              <div className="mt-2 border-t border-gray-100 pt-1">
                <button
                  onClick={() => setShowCompleted(!showCompleted)}
                  className="flex items-center gap-2 w-full px-1 py-2 text-sm text-gray-600 hover:text-gray-900"
                >
                  <ChevronRight className={`w-4 h-4 transition-transform ${showCompleted ? 'rotate-90' : ''}`} />
                  Feitas ({concluidas.length})
                </button>
                {showCompleted && <div>{concluidas.map(renderAcao)}</div>}
              </div>
            )}
          </>
        ) : (
          !isAdding && (
            <div className="px-4 py-10 text-center">
              <p className="text-sm text-gray-700 font-medium">Nenhuma tarefa ainda</p>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Anote o que vai ser feito para chegar nos {formatValue(faltaParaMeta)} que faltam.
              </p>
            </div>
          )
        )}
      </div>
    </div>
    </>
  );
};
