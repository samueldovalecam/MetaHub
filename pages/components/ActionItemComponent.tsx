
import React, { useState } from 'react';
import { ActionItem, IndicatorUnit } from '../types';
import { parseDateOnly, startOfToday } from '../lib/dates';
import { Check, Calendar, Plus, Trash2, Hash, AlignLeft, User, X } from 'lucide-react';

interface ActionItemProps {
  action: ActionItem;
  unit: IndicatorUnit;
  onToggleAction: (id: string) => void;
  onEditAction: (id: string, title: string, responsible: string, contribution: number, deadline?: string, description?: string) => void;
  onAddSubTask: (actionId: string, title: string, responsible: string, deadline?: string) => void;
  onEditSubTask?: (actionId: string, subTaskId: string, title: string, responsible: string, deadline?: string) => void;
  onToggleSubTask: (actionId: string, subTaskId: string) => void;
  onDeleteAction: (id: string) => void;
  onDeleteSubTask: (actionId: string, subTaskId: string) => void;
}

// Bolinha de marcar, no estilo de listas de tarefas: mostra o "check" ao passar o mouse.
const Bolinha: React.FC<{ feita: boolean; pequena?: boolean; onClick: () => void; label: string }> = ({ feita, pequena, onClick, label }) => (
  <button
    type="button"
    onClick={(e) => { e.stopPropagation(); onClick(); }}
    aria-label={label}
    className={`group/check shrink-0 rounded-full border-2 flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
      pequena ? 'w-4 h-4 mt-0.5' : 'w-[18px] h-[18px] mt-[1px]'
    } ${feita ? 'bg-blue-600 border-blue-600' : 'border-gray-400 hover:border-blue-600'}`}
  >
    <Check
      className={`${pequena ? 'w-2.5 h-2.5' : 'w-3 h-3'} ${feita ? 'text-white' : 'text-blue-600 opacity-0 group-hover/check:opacity-100'}`}
      strokeWidth={3}
    />
  </button>
);

const fmtData = (d: string) => parseDateOnly(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');

export const ActionItemComponent: React.FC<ActionItemProps> = ({
  action,
  unit,
  onToggleAction,
  onEditAction,
  onAddSubTask,
  onEditSubTask,
  onToggleSubTask,
  onDeleteAction,
  onDeleteSubTask
}) => {
  // Add SubTask State
  const [newSubTaskTitle, setNewSubTaskTitle] = useState('');
  const [newSubTaskResponsible, setNewSubTaskResponsible] = useState('');
  const [newSubTaskDate, setNewSubTaskDate] = useState('');
  const [isAddingSubTask, setIsAddingSubTask] = useState(false);

  // Edit SubTask State
  const [editingSubTaskId, setEditingSubTaskId] = useState<string | null>(null);
  const [editSubTaskTitle, setEditSubTaskTitle] = useState('');
  const [editSubTaskResponsible, setEditSubTaskResponsible] = useState('');
  const [editSubTaskDate, setEditSubTaskDate] = useState('');

  // Edit Action State
  const [isEditingAction, setIsEditingAction] = useState(false);
  const [editActionTitle, setEditActionTitle] = useState(action.title);
  const [editActionDesc, setEditActionDesc] = useState(action.description || '');
  const [editActionResponsible, setEditActionResponsible] = useState(action.responsible || '');
  const [editActionDeadline, setEditActionDeadline] = useState(action.deadline || '');
  const [editActionContribution, setEditActionContribution] = useState(action.contribution.toString());

  const handleAddSubTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubTaskTitle.trim() && newSubTaskResponsible.trim()) {
      onAddSubTask(action.id, newSubTaskTitle, newSubTaskResponsible, newSubTaskDate || undefined);
      setNewSubTaskTitle('');
      setNewSubTaskResponsible('');
      setNewSubTaskDate('');
      setIsAddingSubTask(false);
    }
  };

  const startEditingSubTask = (subTask: { id: string, title: string, responsible: string, deadline?: string }) => {
    setEditingSubTaskId(subTask.id);
    setEditSubTaskTitle(subTask.title);
    setEditSubTaskResponsible(subTask.responsible);
    setEditSubTaskDate(subTask.deadline || '');
  };

  const handleSaveEditSubTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSubTaskId && editSubTaskTitle.trim() && editSubTaskResponsible.trim() && onEditSubTask) {
      onEditSubTask(action.id, editingSubTaskId, editSubTaskTitle, editSubTaskResponsible, editSubTaskDate || undefined);
      setEditingSubTaskId(null);
    }
  };

  const startEditingAction = () => {
    setIsEditingAction(true);
    setEditActionTitle(action.title);
    setEditActionDesc(action.description || '');
    setEditActionResponsible(action.responsible);
    setEditActionDeadline(action.deadline || '');
    setEditActionContribution(action.contribution.toString());
  };

  const handleSaveEditAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (editActionTitle.trim() && editActionResponsible.trim() && editActionContribution) {
      onEditAction(
        action.id,
        editActionTitle,
        editActionResponsible,
        Number(editActionContribution),
        editActionDeadline || undefined,
        editActionDesc || undefined
      );
      setIsEditingAction(false);
    }
  };

  const formatValue = (val: number) => {
    // Metas de reduzir guardam o peso negativo: mostra "−R$ 500,00", nunca "+-R$ 500,00".
    const sinal = val < 0 ? '−' : '+';
    const abs = Math.abs(val);
    if (unit === 'currency') {
      return `${sinal}${abs.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`;
    }
    if (unit === 'percent') {
      return `${sinal}${abs.toLocaleString('pt-BR')}%`;
    }
    return `${sinal}${abs.toLocaleString('pt-BR')}`;
  };

  const isDeadlinePassed = action.deadline
    ? parseDateOnly(action.deadline) < startOfToday()
    : false;

  const campo = 'w-full text-sm text-gray-700 placeholder-gray-400 bg-transparent focus:outline-none';

  // Modo edição: abre ao clicar no texto da tarefa (como nas listas de tarefas).
  if (isEditingAction) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-3 my-1 shadow-sm">
        <form onSubmit={handleSaveEditAction} className="space-y-2.5">
          <input
            type="text"
            autoFocus
            required
            placeholder="O que vai ser feito?"
            className="w-full text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none"
            value={editActionTitle}
            onChange={(e) => setEditActionTitle(e.target.value)}
          />
          <label className="flex items-center gap-2">
            <AlignLeft className="w-4 h-4 text-gray-400 shrink-0" />
            <input type="text" placeholder="Detalhes (opcional)" className={campo} value={editActionDesc} onChange={(e) => setEditActionDesc(e.target.value)} />
          </label>
          <label className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400 shrink-0" />
            <input type="text" required placeholder="Quem faz?" className={campo} value={editActionResponsible} onChange={(e) => setEditActionResponsible(e.target.value)} />
          </label>
          <div className="flex gap-3">
            <label className="flex items-center gap-2 flex-1 min-w-0">
              <Hash className="w-4 h-4 text-gray-400 shrink-0" />
              <input type="number" step="any" required placeholder="Quanto traz" className={campo} value={editActionContribution} onChange={(e) => setEditActionContribution(e.target.value)} />
            </label>
            <label className="flex items-center gap-2 flex-1 min-w-0">
              <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
              <input type="date" required className={`${campo} text-gray-600`} value={editActionDeadline} onChange={(e) => setEditActionDeadline(e.target.value)} />
            </label>
          </div>
          <div className="flex items-center gap-1 pt-1">
            <button
              type="button"
              onClick={() => onDeleteAction(action.id)}
              className="p-1.5 rounded-full text-gray-500 hover:bg-red-50 hover:text-red-600"
              title="Excluir tarefa"
              aria-label="Excluir tarefa"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setIsEditingAction(false); setIsAddingSubTask(true); }}
              className="text-xs text-gray-600 hover:bg-gray-100 rounded-full px-2.5 py-1.5 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Etapa
            </button>
            <div className="ml-auto flex gap-1">
              <button type="button" onClick={() => setIsEditingAction(false)} className="text-sm text-gray-600 px-3 py-1.5 rounded-full hover:bg-gray-100">
                Cancelar
              </button>
              <button type="submit" className="text-sm font-medium text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-50">
                Salvar
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="group rounded-lg px-2 py-2 -mx-1 hover:bg-gray-50 transition-colors">
      <div className="flex items-start gap-3">
        <Bolinha
          feita={action.completed}
          onClick={() => onToggleAction(action.id)}
          label={action.completed ? 'Marcar tarefa como não feita' : 'Marcar tarefa como feita'}
        />

        <button
          type="button"
          onClick={startEditingAction}
          className="flex-1 min-w-0 text-left rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          title="Clique para editar"
        >
          <div className="flex items-start justify-between gap-2">
            <span className={`text-sm leading-snug line-clamp-3 ${action.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
              {action.title}
            </span>
            <span className={`text-xs font-semibold whitespace-nowrap mt-0.5 ${action.completed ? 'text-gray-400' : 'text-gray-800'}`}>
              {formatValue(action.contribution)}
            </span>
          </div>

          {action.description && !action.completed && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{action.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1.5">
            {action.deadline && !action.completed && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${
                  isDeadlinePassed ? 'border-red-200 text-red-600' : 'border-gray-300 text-gray-600'
                }`}
              >
                <Calendar className="w-3 h-3" />
                {fmtData(action.deadline)}
              </span>
            )}
            {action.completed && action.completedAt && (
              <span className="text-xs text-gray-400">
                Feita em {new Date(action.completedAt).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '')}
              </span>
            )}
            {action.responsible && (
              <span className="text-xs text-gray-500 truncate max-w-[10rem]">{action.responsible}</span>
            )}
          </div>
        </button>
      </div>

      {/* Etapas: recuadas, no mesmo estilo de linha */}
      {(action.subTasks.length > 0 || isAddingSubTask) && (
        <div className="mt-1.5 ml-[30px] space-y-0.5">
          {action.subTasks.map(st => {
            const isSubDeadlinePassed = st.deadline ? parseDateOnly(st.deadline) < startOfToday() : false;

            if (editingSubTaskId === st.id) {
              return (
                <form key={st.id} onSubmit={handleSaveEditSubTask} className="rounded-lg border border-gray-200 bg-white p-2 space-y-2 shadow-sm">
                  <input type="text" autoFocus required placeholder="Nome da etapa" className="w-full text-sm focus:outline-none" value={editSubTaskTitle} onChange={(e) => setEditSubTaskTitle(e.target.value)} />
                  <div className="flex gap-2">
                    <input type="text" required placeholder="Quem faz?" className="flex-1 min-w-0 text-xs text-gray-600 focus:outline-none" value={editSubTaskResponsible} onChange={(e) => setEditSubTaskResponsible(e.target.value)} />
                    <input type="date" className="text-xs text-gray-600 focus:outline-none" value={editSubTaskDate} onChange={(e) => setEditSubTaskDate(e.target.value)} />
                  </div>
                  <div className="flex items-center">
                    <button type="button" onClick={() => { onDeleteSubTask(action.id, st.id); setEditingSubTaskId(null); }} className="p-1 rounded-full text-gray-500 hover:bg-red-50 hover:text-red-600" aria-label="Excluir etapa" title="Excluir etapa">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="ml-auto flex gap-1">
                      <button type="button" onClick={() => setEditingSubTaskId(null)} className="text-xs text-gray-600 px-2.5 py-1 rounded-full hover:bg-gray-100">Cancelar</button>
                      <button type="submit" className="text-xs font-medium text-blue-600 px-2.5 py-1 rounded-full hover:bg-blue-50">Salvar</button>
                    </div>
                  </div>
                </form>
              );
            }

            return (
              <div key={st.id} className="flex items-start gap-2.5 py-1">
                <Bolinha
                  pequena
                  feita={st.completed}
                  onClick={() => onToggleSubTask(action.id, st.id)}
                  label={st.completed ? 'Marcar etapa como não feita' : 'Marcar etapa como feita'}
                />
                <button
                  type="button"
                  onClick={() => startEditingSubTask(st)}
                  className="flex-1 min-w-0 text-left text-xs rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  title="Clique para editar"
                >
                  <span className={st.completed ? 'line-through text-gray-400' : 'text-gray-700'}>{st.title}</span>
                  <span className="text-gray-400">
                    {st.responsible ? ` · ${st.responsible}` : ''}
                  </span>
                  {st.deadline && !st.completed && (
                    <span className={isSubDeadlinePassed ? 'text-red-600' : 'text-gray-400'}> · {fmtData(st.deadline)}</span>
                  )}
                </button>
              </div>
            );
          })}

          {isAddingSubTask && (
            <form onSubmit={handleAddSubTask} className="rounded-lg border border-gray-200 bg-white p-2 space-y-2 shadow-sm">
              <input type="text" autoFocus required placeholder="Nova etapa" className="w-full text-sm focus:outline-none" value={newSubTaskTitle} onChange={(e) => setNewSubTaskTitle(e.target.value)} />
              <div className="flex gap-2">
                <input type="text" required placeholder="Quem faz?" className="flex-1 min-w-0 text-xs text-gray-600 focus:outline-none" value={newSubTaskResponsible} onChange={(e) => setNewSubTaskResponsible(e.target.value)} />
                <input type="date" className="text-xs text-gray-600 focus:outline-none" value={newSubTaskDate} onChange={(e) => setNewSubTaskDate(e.target.value)} />
              </div>
              <div className="flex justify-end gap-1">
                <button type="button" onClick={() => setIsAddingSubTask(false)} className="text-xs text-gray-600 px-2.5 py-1 rounded-full hover:bg-gray-100 inline-flex items-center gap-1">
                  <X className="w-3 h-3" /> Cancelar
                </button>
                <button type="submit" className="text-xs font-medium text-blue-600 px-2.5 py-1 rounded-full hover:bg-blue-50">Salvar</button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
