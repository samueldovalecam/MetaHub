
import React, { useState, useRef, useEffect } from 'react';
import { Indicator } from '../types';
import { ActionItemComponent } from './ActionItemComponent';
import { parseDateOnly, startOfToday, formatarData } from '../lib/dates';
import { ConferirResultadoModal } from './ConferirResultadoModal';
import { formatIndicatorValue } from '../lib/format';
import { getIndicatorPace, PaceStatus, precisaConferirResultado, semQuemFaz } from '../lib/indicatorStatus';
import { GoalHelpModal } from './GoalHelpModal';
import { TaskForm } from './TaskForm';
import { MoreVertical, CirclePlus, ChevronRight, Trash2, Edit2 } from 'lucide-react';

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
  userName?: string; // nome de quem usa: já vem preenchido em "Quem faz?"
  onConfirmarResultado: (indicatorId: string) => Promise<boolean>;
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
  userName = '',
  onConfirmarResultado,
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
  const [showConferir, setShowConferir] = useState(false);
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

  const salvarNovaTarefa = () => {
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

  const dataPrazo = pace.prazo ? formatarData(pace.prazo) : '';
  // Frase que explica a situação. O número da meta é a soma das tarefas feitas,
  // então ficar para trás é sempre ter tarefa atrasada.
  const hojeDia = startOfToday().getTime();
  const tarefasVencidas = indicator.actions.filter(a => a.deadline && parseDateOnly(a.deadline).getTime() < hojeDia);
  const vencidasPendentes = tarefasVencidas.filter(a => !a.completed).length;
  const todasFeitas = hasActions && indicator.actions.every(a => a.completed);
  // PDCA (checar): com tudo feito e a meta batida pelas tarefas, o dono confere se
  // o resultado veio de verdade. Pede de novo se alguma tarefa foi feita depois.
  const precisaConferir = precisaConferirResultado(indicator, pace.status);
  const semResponsavel = indicator.actions.filter(semQuemFaz).length;
  // Amarelo também quando falta dizer quem faz alguma tarefa.
  const alertaNoRitmo = isUnderPlanned || semResponsavel > 0;
  let fraseRitmo: string | null = null;
  if (pace.status === 'abaixo') {
    const esperado = pace.expectedNow !== undefined ? formatValue(pace.expectedNow) : '';
    if (!pace.ritmoPeloPlano) {
      fraseRitmo = `Era para estar em ${esperado} hoje, para chegar na meta no prazo.`;
    } else {
      fraseRitmo = vencidasPendentes === 1 ? 'Tem 1 tarefa atrasada.' : `Tem ${vencidasPendentes} tarefas atrasadas.`;
    }
  } else if (pace.status === 'no-ritmo') {
    // Se as tarefas não bastam para a meta, não dá para dizer "dentro do plano":
    // o próximo passo (anotar mais uma tarefa) já explica.
    fraseRitmo = isUnderPlanned
      ? 'As tarefas anotadas não bastam para chegar na meta.'
      : semResponsavel > 0
      ? (semResponsavel === 1 ? 'Tem 1 tarefa sem quem faz.' : `Tem ${semResponsavel} tarefas sem quem faz.`)
      : pace.ritmoPeloPlano
      ? 'Tudo certo: as tarefas chegam na meta e estão em dia.'
      : 'No ritmo para chegar na meta até o prazo';
  } else if (pace.status === 'vencido') {
    fraseRitmo = todasFeitas
      ? 'As tarefas não bastaram para chegar na meta.'
      : 'O prazo acabou e ainda tem tarefa por fazer.';
  } else if (pace.status === 'batida') {
    fraseRitmo = precisaConferir
      ? 'Você fez todas as tarefas! Confira se o resultado veio de verdade.'
      : 'Meta batida!';
  }

  // Número grande = ponto de partida + o que as tarefas feitas trouxeram.
  const numeroReal = indicator.currentValue;
  const progressoReal = indicator.targetValue === indicator.initialValue
    ? 1
    : (numeroReal - indicator.initialValue) / (indicator.targetValue - indicator.initialValue);
  const progressoPctReal = Math.round(Math.min(Math.max(progressoReal, 0), 1) * 100);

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
        else title = formatarData(action.deadline, true);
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
      onAjustarMeta={() => onEdit(indicator.id)}
    />
    <ConferirResultadoModal
      indicator={showConferir ? indicator : null}
      onClose={() => setShowConferir(false)}
      onConfirmar={onConfirmarResultado}
      onVerFeitas={() => setShowCompleted(true)}
      onNovaTarefa={abrirNovaTarefa}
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
                  onClick={() => { onDelete(indicator.id); setShowMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 1. Onde estou? Número real e meta à esquerda, prazo à direita, barra embaixo */}
        <div className="mt-3">
          {/* Sem "...": se não couber na linha, o prazo desce para a linha de baixo */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="text-sm text-gray-900">
              <span className="text-xl font-semibold" title="Valor atual: o valor do começo + o que as tarefas feitas trouxeram">
                {formatValue(numeroReal)}
              </span>
              {/* "R$ 5.000 para R$ 6.000": serve para subir e para reduzir */}
              <span className="text-gray-500"> para {formatValue(indicator.targetValue)}</span>
            </div>
            {pace.prazo && (
              <span
                className={`shrink-0 text-sm font-medium ${pace.status === 'vencido' ? 'text-red-600' : 'text-gray-900'}`}
                title={`Data da última tarefa${pace.daysLeft !== undefined && pace.daysLeft >= 0 ? ` · ${pace.daysLeft === 0 ? 'é hoje' : `faltam ${pace.daysLeft} dia${pace.daysLeft === 1 ? '' : 's'}`}` : ''}`}
              >
                Prazo: {dataPrazo}
              </span>
            )}
          </div>
          <div className="mt-2 h-1 rounded-full bg-gray-100 overflow-hidden">
            <div className={`h-full rounded-full ${COR_BARRA[pace.status]}`} style={{ width: `${progressoPctReal}%` }} />
          </div>

          {/* 2. Estou bem? Uma frase só, na cor da situação */}
          {fraseRitmo && (
            <p className={`mt-2 rounded-md px-2 py-1 text-xs ${precisaConferir ? 'bg-blue-50 text-blue-800' : pace.status === 'no-ritmo' && alertaNoRitmo ? STATUS_ESTILO.abaixo : STATUS_ESTILO[pace.status]}`}>
              {fraseRitmo}
              {precisaConferir && (
                <>
                  {' '}
                  <button type="button" onClick={() => setShowConferir(true)} className="font-semibold underline underline-offset-2">
                    Conferir
                  </button>
                </>
              )}
              {(pace.status === 'abaixo' || pace.status === 'vencido' || isUnderPlanned || (pace.status === 'no-ritmo' && semResponsavel > 0)) && (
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

      </div>

      {/* Adicionar tarefa */}
      <div className="px-2">
        {isAdding ? (
          <div className="mx-1">
            <TaskForm
              unit={indicator.unit}
              submitLabel="Adicionar"
              values={{ title: newActionTitle, description: newActionDesc, contribution, deadline, responsible: newActionResponsible }}
              onChange={(v) => {
                setNewActionTitle(v.title);
                setNewActionDesc(v.description);
                setContribution(v.contribution);
                setDeadline(v.deadline);
                setNewActionResponsible(v.responsible);
              }}
              onSubmit={salvarNovaTarefa}
              onCancel={() => setIsAdding(false)}
            />
          </div>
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
