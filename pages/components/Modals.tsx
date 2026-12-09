
import React, { useState, useEffect } from 'react';
import { IndicatorUnit } from '../types';
import { X, CheckCircle2, Lock, TrendingUp, Sparkles } from 'lucide-react';
import { TEMPLATE_SEGMENTS, TemplateAction, IndicatorTemplate } from '../lib/templates';
import { lerDigitado, mostrarDigitado } from '../lib/numeroDigitado';

// Fecha a janela com a tecla Esc.
const useCloseOnEscape = (isOpen: boolean, onClose: () => void) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);
};

// --- UPGRADE MODAL ---
interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  useCloseOnEscape(isOpen, onClose);
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 text-white text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-sm">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-bold">Quer cuidar de mais objetivos?</h3>
          <p className="text-blue-100 text-sm mt-1">No plano Grátis você pode ter até 2 objetivos.</p>
        </div>

        <div className="p-6">
          <div className="mb-6">
            <h4 className="font-semibold text-gray-800 mb-2">Plano Pro - R$ 29/mês</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Objetivos sem limite</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" />
                <span>Tudo do plano Grátis</span>
              </li>
            </ul>
          </div>

          <button
            onClick={onUpgrade}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-200 transition-all"
          >
            Atualizar para Pro
          </button>
          <button
            onClick={onClose}
            className="w-full mt-3 py-2 text-gray-400 hover:text-gray-600 text-sm font-medium"
          >
            Agora não
          </button>
        </div>
      </div>
    </div>
  );
};

// --- CONFIRMAR (no lugar da janelinha do navegador) ---
interface ConfirmModalProps {
  isOpen: boolean;
  titulo: string;
  texto: string;
  botao: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, titulo, texto, botao, onConfirm, onClose }) => {
  useCloseOnEscape(isOpen, onClose);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-gray-800">{titulo}</h3>
        <p className="mt-2 text-sm text-gray-600">{texto}</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium">
            Cancelar
          </button>
          <button type="button" onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium">
            {botao}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- INDICATOR MODAL (CREATE/EDIT) ---
interface IndicatorData {
  title: string;
  description?: string;
  unit: IndicatorUnit;
  initialValue: number;
  currentValue?: number; // partida + tarefas feitas
  targetValue: number;
  targetDate?: string;
}

interface IndicatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description?: string;
    unit: IndicatorUnit;
    startValue: number;
    targetValue: number;
    targetDate?: string;
    templateActions?: TemplateAction[];
  }) => void;
  initialData?: IndicatorData | null;
}

export const IndicatorModal: React.FC<IndicatorModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState<IndicatorUnit>('currency');
  const [currentValue, setCurrentValue] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [segmentId, setSegmentId] = useState<string | null>(null);
  const [template, setTemplate] = useState<IndicatorTemplate | null>(null);
  const [createActions, setCreateActions] = useState(true);

  const applyTemplate = (t: IndicatorTemplate) => {
    setTemplate(t);
    setTitle(t.title);
    setDescription(t.description);
    setUnit(t.unit);
    setCreateActions(true);
  };

  // Load initial data when opening for edit
  useEffect(() => {
    if (isOpen && initialData) {
      setTitle(initialData.title);
      setDescription(initialData.description || '');
      setUnit(initialData.unit);
      // Na edição o campo mostra o valor atual (partida + tarefas feitas);
      // ao salvar, volta a guardar o ponto de partida (atual - tarefas feitas).
      setCurrentValue(String(initialData.currentValue ?? initialData.initialValue));
      setTargetValue(initialData.targetValue.toString());
    } else if (isOpen && !initialData) {
      // Reset for create mode
      setTitle('');
      setDescription('');
      setUnit('currency');
      setCurrentValue('');
      setTargetValue('');
    }
    setSegmentId(null);
    setTemplate(null);
    setCreateActions(true);
  }, [isOpen, initialData]);

  useCloseOnEscape(isOpen, onClose);

  if (!isOpen) return null;

  // Meta igual ao ponto de partida já nasce "batida": não deixa salvar.
  const metaIgual = currentValue !== '' && targetValue !== '' && Number(currentValue) === Number(targetValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && currentValue && targetValue && !metaIgual && !isNaN(Number(currentValue)) && !isNaN(Number(targetValue))) {
      const feito = initialData ? (initialData.currentValue ?? initialData.initialValue) - initialData.initialValue : 0;
      onSave({
        title,
        description,
        unit,
        startValue: Number(currentValue) - feito,
        targetValue: Number(targetValue),
        templateActions: !initialData && template && createActions ? template.actions : undefined,
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            {initialData ? 'Editar objetivo' : 'Novo objetivo'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!initialData && (
            <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
              <div className="flex items-center gap-2 text-sm font-medium text-blue-800 mb-2">
                <Sparkles className="w-4 h-4" /> Usar uma ideia pronta (opcional)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_SEGMENTS.map(s => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSegmentId(segmentId === s.id ? null : s.id)}
                    className={`px-2.5 py-1 text-xs rounded-full border transition-colors ${segmentId === s.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-blue-200 text-blue-700 hover:bg-blue-100'}`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {segmentId && (
                <div className="mt-2 grid gap-1.5">
                  {TEMPLATE_SEGMENTS.find(s => s.id === segmentId)!.templates.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => applyTemplate(t)}
                      className={`text-left px-3 py-2 rounded-lg border text-sm transition-colors ${template?.id === t.id ? 'bg-white border-blue-500 ring-1 ring-blue-500' : 'bg-white border-gray-200 hover:border-blue-300'}`}
                    >
                      <span className="font-medium text-gray-800">{t.title}</span>
                      <span className="block text-xs text-gray-500">{t.actions.length} tarefas sugeridas · {t.description}</span>
                    </button>
                  ))}
                </div>
              )}
              {template && (
                <div className="mt-2 text-xs text-gray-600">
                  <p>{template.hint}</p>
                  <label className="mt-2 flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={createActions}
                      onChange={e => setCreateActions(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      Criar as {template.actions.length} tarefas sugeridas, dividindo entre elas o que falta para a meta
                      (depois você ajusta quem faz, quanto e até quando).
                    </span>
                  </label>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">O que você quer alcançar?</label>
            <input
              required
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Ex.: Faturamento do mês"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Detalhes (opcional)</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Um detalhe, se quiser"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Como você mede?</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setUnit('currency')}
                className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors ${unit === 'currency' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                Dinheiro (R$)
              </button>
              <button
                type="button"
                onClick={() => setUnit('percent')}
                className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors ${unit === 'percent' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                Porcentagem (%)
              </button>
              <button
                type="button"
                onClick={() => setUnit('number')}
                className={`px-2 py-2 text-xs font-medium rounded-lg border transition-colors ${unit === 'number' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              >
                Quantidade
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Qual o valor atual?</label>
              <input
                required
                type="text"
                inputMode="decimal"
                value={mostrarDigitado(currentValue)}
                onChange={e => setCurrentValue(lerDigitado(e.target.value))}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Onde quer chegar (meta)</label>
              <input
                required
                type="text"
                inputMode="decimal"
                value={mostrarDigitado(targetValue)}
                onChange={e => setTargetValue(lerDigitado(e.target.value))}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>


          {initialData && !metaIgual && (
            <p className="text-xs text-gray-500 -mt-1">
              Já conta o que as tarefas feitas trouxeram. Se o número mudou (um mês mais fraco, por exemplo), corrija aqui.
            </p>
          )}

          {metaIgual && (
            <p className="text-xs text-red-600 -mt-1">A meta precisa ser diferente do valor atual.</p>
          )}

          <button
            type="submit"
            disabled={metaIgual}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {initialData ? 'Salvar alterações' : 'Criar objetivo'}
          </button>
        </form>
      </div>
    </div>
  );
};
