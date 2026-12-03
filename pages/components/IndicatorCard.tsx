
import React, { useState, useRef, useEffect } from 'react';
import { Indicator } from '../types';
import { ActionItemComponent } from './ActionItemComponent';
import { parseDateOnly, startOfToday } from '../lib/dates';
import { formatIndicatorValue } from '../lib/format';
import { getIndicatorPace, PaceStatus } from '../lib/indicatorStatus';
import { needsHelp } from '../lib/diagnosis';
import { GoalHelpModal } from './GoalHelpModal';
import { MoreVertical, PlusCircle, Calendar, Hash, Trash2, Edit2, AlignLeft, User, LineChart, Flag, LifeBuoy, AlertCircle } from 'lucide-react';

const COR_BARRA: Record<PaceStatus, string> = {
  'sem-prazo': 'bg-blue-600',
  batida: 'bg-green-500',
  'no-ritmo': 'bg-blue-600',
  abaixo: 'bg-amber-500',
  vencido: 'bg-red-500',
};

const STATUS_TEXTO: Record<PaceStatus, string> = {
  'sem-prazo': '',
  batida: 'Meta batida',
  'no-ritmo': 'Indo bem',
  abaixo: 'Ficando para trás',
  vencido: 'Prazo acabou',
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

  const progressoPct = Math.round(Math.min(Math.max(pace.progress, 0), 1) * 100);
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
    else if (pace.status === 'vencido') avisoCurto = 'O prazo acabou';
    else avisoCurto = 'Abaixo do esperado para a data';
  }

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
      className="w-[calc(100vw-2.25rem)] sm:w-[360px] shrink-0 h-full flex flex-col bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.05)] border border-gray-100 mx-1.5 sm:mx-2 overflow-hidden transition-all hover:shadow-md snap-start"
    >
      {/* Header with Math */}
      <div className="p-5 pb-3 border-b border-gray-50 relative">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0 pr-2">
            <div className="flex items-center gap-2 relative">
              <h3 className="text-lg font-bold text-gray-900 leading-tight truncate" title={indicator.title}>
                {indicator.title}
              </h3>
            </div>
            {indicator.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2" title={indicator.description}>
                {indicator.description}
              </p>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Opções do objetivo"
              className="text-gray-400 hover:bg-gray-100 p-1 rounded-full transition-colors"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-20 animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    onEdit(indicator.id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => {
                    setShowHelp(true);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <LifeBuoy className="w-3.5 h-3.5" /> O que fazer?
                </button>
                <button
                  onClick={() => {
                    onDelete(indicator.id);
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Número principal: atual em destaque, meta e quanto falta numa linha */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between gap-3">
            <div className="text-2xl font-bold text-gray-900 truncate" title={`Atual: ${formatValue(indicator.currentValue)}`}>
              {formatValue(indicator.currentValue)}
            </div>
            <div className="text-sm text-gray-500 shrink-0">
              meta <span className="font-semibold text-gray-800">{formatValue(indicator.targetValue)}</span>
            </div>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-gray-100 overflow-hidden">
            <div className={`h-full rounded-full ${COR_BARRA[pace.status]}`} style={{ width: `${progressoPct}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between gap-2 text-xs text-gray-500">
            <span>{faltaParaMeta > 0 ? `Faltam ${formatValue(faltaParaMeta)}` : 'Meta alcançada'}</span>
            <span className="truncate">
              {temResultado
                ? `anotado em ${parseDateOnly(ultimoResultado.measuredAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}`
                : 'estimado pelas tarefas feitas'}
            </span>
          </div>
        </div>

        {/* Situação (prazo) + anotar resultado */}
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {pace.status === 'sem-prazo' ? (
            <button
              type="button"
              onClick={() => onEdit(indicator.id)}
              className="inline-flex items-center gap-1 text-gray-500 hover:text-blue-600 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <Flag className="w-3.5 h-3.5" /> Definir prazo
            </button>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 font-medium px-2 py-1 rounded-md min-w-0 ${STATUS_ESTILO[pace.status]}`}
              title={pace.status === 'abaixo' && pace.expectedNow !== undefined ? `Pelo prazo, já deveria estar em ${formatValue(pace.expectedNow)}` : undefined}
            >
              <Flag className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {STATUS_TEXTO[pace.status]}
                {indicator.targetDate && pace.status !== 'batida' && pace.status !== 'vencido' &&
                  ` · ${pace.daysLeft === 0 ? 'vence hoje' : `${pace.daysLeft} dia${pace.daysLeft === 1 ? '' : 's'}`}`}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={() => onRegisterResult(indicator.id)}
            className="shrink-0 inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <LineChart className="w-3.5 h-3.5" /> Anotar resultado
          </button>
        </div>

        {/* Um único aviso quando algo precisa de atenção; o detalhe fica na janela de ajuda */}
        {avisoCurto && (
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="mt-3 w-full flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-900 hover:bg-amber-50 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{avisoCurto}</span>
            </span>
            <span className="font-semibold shrink-0">Ver o que fazer</span>
          </button>
        )}
      </div>

      {/* Add Action Button / Form */}
      <div className="px-4 py-3 bg-gray-50/30">
        {isAdding ? (
          <form onSubmit={handleSubmit} className="bg-white p-3 rounded-xl shadow-sm border border-blue-200 animate-in zoom-in-95 duration-200">
            <div className="mb-2">
              <input
                type="text"
                autoFocus
                required
                placeholder="O que vai ser feito?"
                className="w-full text-sm font-medium text-gray-800 placeholder-gray-400 border-b border-gray-200 pb-1 focus:border-blue-500 focus:outline-none"
                value={newActionTitle}
                onChange={(e) => setNewActionTitle(e.target.value)}
              />
            </div>

            <div className="mb-3 relative">
              <AlignLeft className="w-3 h-3 absolute top-1 left-0 text-gray-400" />
              <input
                type="text"
                placeholder="Descrição (opcional)"
                className="w-full text-xs text-gray-600 placeholder-gray-400 pl-5 focus:outline-none bg-transparent"
                value={newActionDesc}
                onChange={(e) => setNewActionDesc(e.target.value)}
              />
            </div>

            <div className="mb-3 relative">
              <User className="w-3 h-3 absolute top-1 left-0 text-gray-400" />
              <input
                type="text"
                required
                placeholder="Quem faz?"
                className="w-full text-xs text-gray-600 placeholder-gray-400 pl-5 focus:outline-none bg-transparent"
                value={newActionResponsible}
                onChange={(e) => setNewActionResponsible(e.target.value)}
              />
            </div>

            <div className="flex gap-2 mb-3">
              <div className="flex-1 relative">
                <Hash className="w-3 h-3 absolute top-2 left-2 text-gray-400" />
                <input
                  type="number"
                  step="any"
                  required
                  placeholder={indicator.unit === 'currency' ? 'Quanto deve trazer (R$)' : 'Quanto deve trazer'}
                  className="w-full text-xs bg-gray-50 rounded-md py-1.5 pl-6 pr-2 border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none"
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                />
              </div>
              <div className="flex-1 relative">
                <Calendar className="w-3 h-3 absolute top-2 left-2 text-gray-400" />
                <input
                  type="date"
                  required
                  className="w-full text-xs bg-gray-50 rounded-md py-1.5 pl-6 pr-2 border border-gray-200 focus:ring-1 focus:ring-blue-500 outline-none text-gray-600"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="text-xs text-gray-500 px-3 py-1 hover:bg-gray-100 rounded"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700 font-medium"
              >
                Adicionar
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 text-gray-500 hover:text-blue-600 hover:bg-white hover:shadow-sm px-3 py-2 rounded-lg transition-all w-full text-left font-medium text-sm border border-transparent hover:border-gray-100"
          >
            <PlusCircle className="w-5 h-5 text-blue-500" strokeWidth={1.5} />
            <span className="text-blue-600">Adicionar tarefa</span>
          </button>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-2 py-2 custom-scrollbar bg-gray-50/30">
        {hasActions ? (
          <div className="space-y-4 px-2">
            {/* Grouped Pending Actions */}
            {(() => {
              const pendingActions = indicator.actions.filter(a => !a.completed);

              // Helper to normalize date (remove time)
              const normalizeDate = (dateStr: string) => parseDateOnly(dateStr).getTime();

              const today = new Date();
              const todayTime = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
              const tomorrowTime = todayTime + 86400000;

              const groups: { [key: string]: typeof pendingActions } = {};

              pendingActions.forEach(action => {
                if (!action.deadline) {
                  const key = 'Sem data';
                  if (!groups[key]) groups[key] = [];
                  groups[key].push(action);
                  return;
                }

                const actionTime = normalizeDate(action.deadline);
                let key = '';

                if (actionTime < todayTime) key = 'Atrasadas';
                else if (actionTime === todayTime) key = 'Hoje';
                else if (actionTime === tomorrowTime) key = 'Amanhã';
                else key = parseDateOnly(action.deadline).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });

                if (!groups[key]) groups[key] = [];
                groups[key].push(action);
              });

              // Sort actions by date first, then group
              const sortedPending = [...pendingActions].sort((a, b) => {
                const tA = a.deadline ? parseDateOnly(a.deadline).getTime() : Infinity;
                const tB = b.deadline ? parseDateOnly(b.deadline).getTime() : Infinity;
                return tA - tB;
              });

              const finalGroups: { title: string, actions: typeof pendingActions }[] = [];

              sortedPending.forEach(action => {
                if (!action.deadline) return;

                const actionTime = normalizeDate(action.deadline);
                let title = '';

                if (actionTime < todayTime) title = 'Atrasadas';
                else if (actionTime === todayTime) title = 'Hoje';
                else if (actionTime === tomorrowTime) title = 'Amanhã';
                else title = parseDateOnly(action.deadline).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' });

                let lastGroup = finalGroups[finalGroups.length - 1];
                if (!lastGroup || lastGroup.title !== title) {
                  finalGroups.push({ title, actions: [] });
                  lastGroup = finalGroups[finalGroups.length - 1];
                }
                lastGroup.actions.push(action);
              });

              return finalGroups.map(group => (
                <div key={group.title}>
                  <h4 className={`text-xs font-semibold mb-2 ${group.title === 'Atrasadas' ? 'text-red-500' : 'text-gray-500'}`}>
                    {group.title}
                  </h4>
                  <div className="space-y-1">
                    {group.actions.map(action => (
                      <ActionItemComponent
                        key={action.id}
                        action={action}
                        unit={indicator.unit}
                        onToggleAction={(actId) => onToggleAction(indicator.id, actId)}
                        onEditAction={(actId, title, responsible, contribution, deadline, description) => onEditAction(indicator.id, actId, title, responsible, contribution, deadline, description)}
                        onAddSubTask={(actId, title, responsible, dl) => onAddSubTask(indicator.id, actId, title, responsible, dl)}
                        onEditSubTask={(actId, subId, title, responsible, dl) => onEditSubTask(indicator.id, actId, subId, title, responsible, dl)}
                        onToggleSubTask={(actId, subId) => onToggleSubTask(indicator.id, actId, subId)}
                        onDeleteAction={(actId) => onDeleteAction(indicator.id, actId)}
                        onDeleteSubTask={(actId, subId) => onDeleteSubTask(indicator.id, actId, subId)}
                      />
                    ))}
                  </div>
                </div>
              ));
            })()}

            {/* Completed Actions Section */}
            {(() => {
              const completedActions = indicator.actions.filter(a => a.completed);
              if (completedActions.length === 0) return null;

              return (
                <div className="mt-4">
                  <button
                    onClick={() => setShowCompleted(!showCompleted)}
                    className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 py-2 w-full transition-colors"
                  >
                    <svg
                      className={`w-4 h-4 transition-transform ${showCompleted ? 'rotate-90' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                    <span className="font-medium">Feitas ({completedActions.length})</span>
                  </button>

                  {showCompleted && (
                    <div className="space-y-1 animate-in fade-in duration-200">
                      {completedActions.map(action => (
                        <ActionItemComponent
                          key={action.id}
                          action={action}
                          unit={indicator.unit}
                          onToggleAction={(actId) => onToggleAction(indicator.id, actId)}
                          onEditAction={(actId, title, responsible, contribution, deadline, description) => onEditAction(indicator.id, actId, title, responsible, contribution, deadline, description)}
                          onAddSubTask={(actId, title, responsible, dl) => onAddSubTask(indicator.id, actId, title, responsible, dl)}
                          onEditSubTask={(actId, subId, title, responsible, dl) => onEditSubTask(indicator.id, actId, subId, title, responsible, dl)}
                          onToggleSubTask={(actId, subId) => onToggleSubTask(indicator.id, actId, subId)}
                          onDeleteAction={(actId) => onDeleteAction(indicator.id, actId)}
                          onDeleteSubTask={(actId, subId) => onDeleteSubTask(indicator.id, actId, subId)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center px-6 opacity-60 mt-4">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
              <PlusCircle className="w-6 h-6 text-gray-300" />
            </div>
            <h4 className="text-gray-900 font-medium text-sm mb-1">O que você vai fazer?</h4>
            <p className="text-xs text-gray-500 leading-relaxed">
              Anote as tarefas para chegar nos {formatValue(faltaParaMeta)} que faltam.
            </p>
          </div>
        )}
      </div>
    </div>
    </>
  );
};
