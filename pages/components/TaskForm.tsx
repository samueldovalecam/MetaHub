import React, { useState } from 'react';
import { AlignLeft, User } from 'lucide-react';
import { IndicatorUnit } from '../types';
import { DateChip } from './DatePicker';
import { lerDigitado, mostrarDigitado } from '../lib/numeroDigitado';
import { Check } from 'lucide-react';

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
  feita?: boolean; // editando tarefa já feita
}

const chip = (vazio: boolean, erro: boolean) =>
  `relative inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-sm transition-colors ${
    erro ? 'border-red-400 text-red-600' : vazio ? 'border-gray-300 text-gray-500 hover:bg-gray-50' : 'border-gray-300 text-gray-800 hover:bg-gray-50'
  }`;

export const TaskForm: React.FC<TaskFormProps> = ({ values, onChange, onSubmit, onCancel, unit, submitLabel, extraActions, feita }) => {
  const [tentou, setTentou] = useState(false);
  const set = (k: keyof TaskFormValues) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...values, [k]: e.target.value });

  const pesoZero = values.contribution !== '' && Number(values.contribution) === 0;
  const falta = {
    title: !values.title.trim(),
    contribution: values.contribution === '' || pesoZero || isNaN(Number(values.contribution)), // peso zero não ajuda a meta
    deadline: !values.deadline,
    responsible: !values.responsible.trim(),
  };
  const valido = !Object.values(falta).some(Boolean);

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (valido) onSubmit();
  };

  // Tarefa feita: o valor passa a ser "quanto trouxe" e pode ser corrigido.
  const rotuloValor = feita ? 'Quanto trouxe?' : 'Quanto traz?';
  const largura =(texto: string, min: number) => `${Math.max(texto.length, min) + 1}ch`;

  return (
    <form onSubmit={enviar} className="rounded-lg bg-white px-2 py-2 my-1">
      {/* Título ao lado da bolinha */}
      <div className="flex items-center gap-3">
        {/* Tarefa feita continua com a bolinha marcada enquanto edita */}
        {feita ? (
          <span className="w-5 h-5 shrink-0 rounded-full bg-blue-600 flex items-center justify-center" aria-hidden>
            <Check className="w-3 h-3 text-white" strokeWidth={3} />
          </span>
        ) : (
          <span className="w-5 h-5 shrink-0 rounded-full border-2 border-gray-300" aria-hidden />
        )}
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
      {/* Um por linha: assim a posição não muda conforme o tamanho do texto */}
      <div className="flex flex-col items-start gap-2 pl-8 mt-2.5">
        <DateChip
          value={values.deadline}
          onChange={(d) => onChange({ ...values, deadline: d })}
          className={tentou && falta.deadline ? 'border-red-400 text-red-600' : undefined}
        />

        <label
          className={chip(values.contribution === '', tentou && falta.contribution)}
          title={feita ? 'Quanto esta tarefa trouxe de verdade? Corrija se veio diferente do previsto.' : 'Quanto esta tarefa deve trazer? Não sabe? Coloque um valor pequeno.'}
        >
          {feita && values.contribution !== '' && <span className="shrink-0 text-gray-500">Trouxe</span>}
          {unit === 'currency' && <span className="shrink-0">R$</span>}
          <input
            type="text"
            inputMode="decimal"
            placeholder={rotuloValor}
            aria-label={feita ? 'Quanto trouxe?' : 'Quanto deve trazer?'}
            className="bg-transparent focus:outline-none placeholder-current [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            style={{ width: largura(mostrarDigitado(values.contribution) || rotuloValor, 2) }}
            value={mostrarDigitado(values.contribution)}
            onChange={e => onChange({ ...values, contribution: lerDigitado(e.target.value) })}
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
        <p className="pl-8 mt-2 text-xs text-red-600">
          {pesoZero && !falta.title && !falta.deadline && !falta.responsible
            ? 'A tarefa precisa trazer algum valor (não pode ser zero).'
            : 'Preencha o que está em vermelho.'}
        </p>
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
