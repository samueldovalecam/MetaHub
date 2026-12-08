import React, { useRef, useState } from 'react';
import { AlignLeft, Calendar, User } from 'lucide-react';
import { IndicatorUnit } from '../types';
import { parseDateOnly } from '../lib/dates';

// Formulário de tarefa no estilo Google Tarefas: título ao lado da bolinha,
// "Detalhes" embaixo e o resto em botõezinhos (prazo, quanto traz, quem faz).
// Usado para criar e para editar tarefa.

export interface TaskFormValues {
  title: string;
  description: string;
  contribution: string;
  deadline: string;
  responsible: string;
}

interface TaskFormProps {
  values: TaskFormValues;
  onChange: (v: TaskFormValues) => void;
  onSubmit: () => void;
  onCancel: () => void;
  unit: IndicatorUnit;
  submitLabel: string;
  extraActions?: React.ReactNode; // ex.: excluir, + Etapa (na edição)
}

const chip = (vazio: boolean, erro: boolean) =>
  `relative inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-sm transition-colors ${
    erro ? 'border-red-400 text-red-600' : vazio ? 'border-gray-300 text-gray-500 hover:bg-gray-50' : 'border-gray-300 text-gray-800 hover:bg-gray-50'
  }`;

export const TaskForm: React.FC<TaskFormProps> = ({ values, onChange, onSubmit, onCancel, unit, submitLabel, extraActions }) => {
  const [tentou, setTentou] = useState(false);
  const dataRef = useRef<HTMLInputElement>(null);
  const set = (k: keyof TaskFormValues) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...values, [k]: e.target.value });

  const falta = {
    title: !values.title.trim(),
    contribution: values.contribution === '',
    deadline: !values.deadline,
    responsible: !values.responsible.trim(),
  };
  const valido = !Object.values(falta).some(Boolean);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (valido) onSubmit();
  };

  const abrirCalendario = () => {
    const el = dataRef.current;
    if (!el) return;
    try { el.showPicker(); } catch { el.focus(); }
  };

  const dataTexto = values.deadline
    ? parseDateOnly(values.deadline).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
    : 'Até quando?';
  const largura = (texto: string, min: number) => `${Math.max(texto.length, min) + 1}ch`;

  return (
    <form onSubmit={enviar} className="rounded-lg bg-white px-2 py-2 my-1">
      {/* Título ao lado da bolinha */}
      <div className="flex items-center gap-3">
        <span className="w-5 h-5 shrink-0 rounded-full border-2 border-gray-300" aria-hidden />
        <input
          type="text"
          autoFocus
          placeholder="O que vai fazer?"
          aria-label="O que vai fazer?"
          className={`w-full text-base text-gray-900 bg-transparent focus:outline-none ${tentou && falta.title ? 'placeholder-red-400' : 'placeholder-gray-500'}`}
          value={values.title}
          onChange={set('title')}
        />
      </div>

      {/* Detalhes */}
      <label className="flex items-center gap-2 pl-8 mt-1.5">
        <AlignLeft className="w-4 h-4 text-gray-500 shrink-0" />
        <input
          type="text"
          placeholder="Detalhes"
          className="w-full text-sm text-gray-700 placeholder-gray-500 bg-transparent focus:outline-none"
          value={values.description}
          onChange={set('description')}
        />
      </label>

      {/* Botõezinhos: prazo, quanto traz, quem faz */}
      <div className="flex flex-wrap gap-2 pl-8 mt-2.5">
        <button type="button" onClick={abrirCalendario} className={chip(!values.deadline, tentou && falta.deadline)} title="Até quando?">
          <Calendar className="w-4 h-4 shrink-0" />
          {dataTexto}
          <input
            ref={dataRef}
            type="date"
            tabIndex={-1}
            aria-label="Até quando?"
            className="absolute inset-0 opacity-0 pointer-events-none"
            value={values.deadline}
            onChange={set('deadline')}
          />
        </button>

        <label className={chip(values.contribution === '', tentou && falta.contribution)} title="Quanto esta tarefa deve trazer? Não sabe? Coloque um valor pequeno.">
          {unit === 'currency' && <span className="shrink-0">R$</span>}
          <input
            type="number"
            step="any"
            placeholder="Quanto traz?"
            aria-label="Quanto deve trazer?"
            className="bg-transparent focus:outline-none placeholder-current [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            style={{ width: largura(values.contribution || 'Quanto traz?', 2) }}
            value={values.contribution}
            onChange={set('contribution')}
          />
          {unit === 'percent' && <span className="shrink-0">%</span>}
        </label>

        <label className={chip(!values.responsible.trim(), tentou && falta.responsible)} title="Quem faz?">
          <User className="w-4 h-4 shrink-0" />
          <input
            type="text"
            placeholder="Quem faz?"
            aria-label="Quem faz?"
            className="bg-transparent focus:outline-none placeholder-current"
            style={{ width: largura(values.responsible || 'Quem faz?', 4) }}
            value={values.responsible}
            onChange={set('responsible')}
          />
        </label>
      </div>

      {tentou && !valido && (
        <p className="pl-8 mt-2 text-xs text-red-600">Preencha o que está em vermelho.</p>
      )}

      <div className="flex items-center gap-1 mt-3">
        {extraActions}
        <div className="ml-auto flex gap-1">
          <button type="button" onClick={onCancel} className="text-sm text-gray-600 px-3 py-1.5 rounded-full hover:bg-gray-100">
            Cancelar
          </button>
          <button type="submit" className="text-sm font-medium text-blue-600 px-3 py-1.5 rounded-full hover:bg-blue-50">
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
};
