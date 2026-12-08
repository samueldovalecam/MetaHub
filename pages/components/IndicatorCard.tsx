
import React, { useState, useRef, useEffect } from 'react';
import { Indicator } from '../types';
import { ActionItemComponent } from './ActionItemComponent';
import { parseDateOnly, startOfToday } from '../lib/dates';
import { formatIndicatorValue } from '../lib/format';
import { getIndicatorPace, PaceStatus } from '../lib/indicatorStatus';
import { GoalHelpModal } from './GoalHelpModal';
import { MoreVertical, CirclePlus, ChevronRight, Calendar, Hash, Trash2, Edit2, AlignLeft, User, LineChart, Flag, LifeBuoy } from 'lucide-react';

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
  userName?: string; // nome de quem usa: já vem preenchido em "Quem faz?"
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
  onRegisterResult,
  userName = ''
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

  // Abre o formulário de tarefa com o nome de quem usa já preenchido (pode trocar).
  const abrirNovaTarefa = () => {
    // Sem nome na conta, usa quem fez a última tarefa deste objetivo.
    const ultimoNome = [...indicator.actions].reverse().find(a => a.responsible?.trim())?.responsible || '';
    if (!newActionResponsible.trim()) setNewActionResponsible(userName.trim() || ultimoNome);
    setIsAdding(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newActionTitle.trim() && newActionResponsible.trim() && contribution && deadline) {
      onAddAction(indicator.id, newActionTitle, newActionResponsible, Number(contribution), deadline, newActionDesc || undefined);
      setNewActionTitle('');
      setNewActionDesc('');
      setNewActionResponsible(userName);
      setContribution('');
      setDeadline('');
      setIsAdding(false);
    }
  };

  const formatValue = (val: number) => formatIndicatorValue(val, indicator.unit);

  const diff = indicator.targetValue - indicator.currentValue;
  // +1 para metas de aumentar (faturamento), -1 para metas de reduzir (custos).
  const direcao = indicator.targetValue >= indicator.initialValue ? 1 : -1;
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
      fraseRitmo = `Era para estar em ${esperado} hoje, para chegar na meta no prazo.`;
    } else if (vencidasPendentes > 0) {
      fraseRitmo = `Era para estar em ${esperado} hoje.`; // a tarefa atrasada aparece logo abaixo, no próximo passo
    } else {
      fraseRitmo = `Era para estar em ${esperado} hoje. As tarefas foram feitas, mas trouxeram menos que o previsto.`;
    }
  } else if (pace.status === 'no-ritmo') {
    // Se as tarefas não bastam para a meta, não dá para dizer "dentro do plano":
    // o próximo passo (anotar mais uma tarefa) já explica.
    fraseRitmo = isUnderPlanned
      ? null
      : pace.ritmoPeloPlano
      ? 'Dentro do plano: as tarefas planejadas trazem o resultado esperado'
      : 'No ritmo para chegar na meta até o prazo';
  } else if (pace.status === 'vencido') {
    fraseRitmo = todasFeitas
      ? 'O prazo acabou. As tarefas foram feitas, mas trouxeram menos que o previsto.'
      : 'O prazo acabou e ainda tem tarefa por fazer.';
  } else if (pace.status === 'batida') {
    fraseRitmo = 'Meta batida!';
  }

  // Número grande = resultado real (o último anotado). Sem nada anotado, é o
  // ponto de partida; o que as tarefas feitas preveem aparece pequeno ao lado.
  const numeroReal = temResultado ? indicator.currentValue : indicator.initialValue;
  const faltaReal = Math.max((indicator.targetValue - numeroReal) * direcao, 0);
  const progressoReal = indicator.targetValue === indicator.initialValue
    ? 1
    : (numeroReal - indicator.initialValue) / (indicator.targetValue - indicator.initialValue);
  const progressoPctReal = Math.round(Math.min(Math.max(progressoReal, 0), 1) * 100);
  const mostrarPrevisto = indicator.plannedValue !== numeroReal && temAcoesConcluidas;

  // Próximo passo: um único botão que diz o que fazer agora, conforme a situação.
  const hojeMs = startOfToday().getTime();
  const atrasada = indicator.actions
    .filter(a => !a.completed && a.deadline && parseDateOnly(a.deadline).getTime() < hojeMs)
    .sort((a, b) => (a.deadline! < b.deadline! ? -1 : 1))[0];
  const diasSemResultado = temResultado
    ? Math.floor((hojeMs - parseDateOnly(ultimoResultado.measuredAt).getTime()) / 86400000)
    : null;
  const tarefaDepoisDoPrazo = !!indicator.targetDate && indicator.actions.some(
    a => !a.completed && a.deadline && a.deadline > indicator.targetDate!
  );
  const encurtar = (s: string) => (s.length > 28 ? `${s.slice(0, 26).trim()}…` : s);
  let proximo: { motivo?: string; label: string; onClick: () => void } | null = null;
  if (pace.status === 'batida') {
    proximo = null;
  } else if (!hasActions) {
    proximo = { motivo: 'O que você vai fazer para chegar na meta?', label: 'Anotar o que vou fazer', onClick: abrirNovaTarefa };
  } else if (atrasada) {
    proximo = {
      motivo: `"${encurtar(atrasada.title)}" era para ${parseDateOnly(atrasada.deadline!).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')}. Já fez?`,
      label: 'Sim, marcar como feita',
      onClick: () => onToggleAction(indicator.id, atrasada.id),
    };
  } else if (realAbaixoDoPrevisto) {
    // A frase de situação logo acima já explica; aqui fica só o botão.
    proximo = { label: 'Ver o que mudar', onClick: () => setShowHelp(true) };
  } else if (isUnderPlanned) {
    proximo = { motivo: `As tarefas não bastam: faltam ${formatValue(missingPlanned)}.`, label: 'Anotar mais uma tarefa', onClick: abrirNovaTarefa };
  } else if (temAcoesConcluidas && (diasSemResultado === null || diasSemResultado >= 7)) {
    proximo = {
      motivo: diasSemResultado === null ? 'Você ainda não anotou o resultado.' : `Faz ${diasSemResultado} dias que não anota o resultado.`,
      label: 'Anotar o resultado de hoje',
      onClick: () => onRegisterResult(indicator.id),
    };
  } else if (tarefaDepoisDoPrazo) {
    proximo = { motivo: 'Tem tarefa que termina depois do prazo.', label: 'Mudar o prazo', onClick: () => onEdit(indicator.id) };
  }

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
      onPlanAction={abrirNovaTarefa}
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

        {/* 1. Onde estou? Número real, meta e barra */}
        <div className="mt-3">
          <div className="text-sm text-gray-900 truncate">
            <span className="text-xl font-semibold" title={temResultado ? `Anotado em ${parseDateOnly(ultimoResultado.measuredAt).toLocaleDateString('pt-BR')}` : 'Ainda sem resultado anotado'}>
              {formatValue(numeroReal)}
            </span>
            <span className="text-gray-500"> de {formatValue(indicator.targetValue)}</span>
          </div>
          <div className="mt-2 h-1 rounded-full bg-gray-100 overflow-hidden">
            <div className={`h-full rounded-full ${COR_BARRA[pace.status]}`} style={{ width: `${progressoPctReal}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
            <span>{faltaReal > 0 ? `Faltam ${formatValue(faltaReal)}` : 'Meta alcançada'}</span>
            {mostrarPrevisto && (
              <>
                <span aria-hidden>·</span>
                <span title="O que as tarefas feitas deveriam ter trazido">previsto {formatValue(indicator.plannedValue)}</span>
              </>
            )}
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
                  ? `Prazo acabou em ${dataPrazo}`
                  : pace.daysLeft === undefined
                  ? `Prazo: ${dataPrazo}`
                  : `Prazo: ${dataPrazo}${pace.prazoPelasTarefas ? ' (última tarefa)' : ''} · ${pace.daysLeft === 0 ? 'é hoje' : `daqui a ${pace.daysLeft} dia${pace.daysLeft === 1 ? '' : 's'}`}`}
              </button>
            ) : null}
          </div>

          {/* 2. Estou bem? Uma frase só, na cor da situação */}
          {fraseRitmo && (
            <p className={`mt-2 rounded-md px-2 py-1 text-xs ${STATUS_ESTILO[pace.status]}`}>
              {fraseRitmo}
              {(pace.status === 'abaixo' || pace.status === 'vencido') && (
                <>
                  {' '}
                  <button type="button" onClick={() => setShowHelp(true)} className="font-semibold underline underline-offset-2">
                    Ver o que fazer
                  </button>
                </>
              )}
            </p>
          )}
        </div>

        {/* 3. O que faço agora? Um único botão de próximo passo */}
        {proximo && (
          <div className="mt-3">
            {proximo.motivo && <p className="text-xs text-gray-600 mb-1.5">{proximo.motivo}</p>}
            <button
              type="button"
              onClick={proximo.onClick}
              className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
            >
              {proximo.label}
            </button>
          </div>
        )}
      </div>

      {/* Adicionar tarefa */}
      <div className="px-2">
        {isAdding ? (
          <form onSubmit={handleSubmit} className="mx-1 my-1 rounded-lg border border-gray-200 p-3 space-y-3 shadow-sm">
            <input
              type="text"
              autoFocus
              required
              placeholder="O que vai fazer?"
              className="w-full text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
              value={newActionTitle}
              onChange={(e) => setNewActionTitle(e.target.value)}
            />
            <div>
              <label className="flex items-center gap-2">
                <Hash className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="number"
                  step="any"
                  required
                  placeholder={indicator.unit === 'currency' ? 'Quanto deve trazer? (R$)' : 'Quanto deve trazer?'}
                  className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none"
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                />
              </label>
              <p className="pl-6 mt-0.5 text-[11px] text-gray-400">Não sabe? Coloque um valor pequeno. Depois você vê se acertou.</p>
            </div>
            <label className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
              <span className="text-sm text-gray-400 shrink-0">Até quando?</span>
              <input type="date" required className="w-full text-sm text-gray-700 focus:outline-none" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </label>
            <label className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400 shrink-0" />
              <span className="text-sm text-gray-400 shrink-0">Quem faz?</span>
              <input type="text" required placeholder="Nome" className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none" value={newActionResponsible} onChange={(e) => setNewActionResponsible(e.target.value)} />
            </label>
            <label className="flex items-center gap-2">
              <AlignLeft className="w-4 h-4 text-gray-400 shrink-0" />
              <input type="text" placeholder="Detalhes (opcional)" className="w-full text-sm text-gray-700 placeholder-gray-400 focus:outline-none" value={newActionDesc} onChange={(e) => setNewActionDesc(e.target.value)} />
            </label>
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
            onClick={abrirNovaTarefa}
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
                Anote o que vai fazer para chegar na meta.
              </p>
            </div>
          )
        )}
      </div>
    </div>
    </>
  );
};
