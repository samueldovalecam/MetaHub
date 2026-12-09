import React, { useEffect } from 'react';
import { X, LifeBuoy, PlusCircle, CheckCircle2, Edit2 } from 'lucide-react';
import { Indicator } from '../types';
import { diagnoseIndicator } from '../lib/diagnosis';

interface GoalHelpModalProps {
  indicator: Indicator | null;
  onClose: () => void;
  onPlanAction: () => void;
  onAjustarMeta: () => void;
}

// "Minha meta não está batendo — e agora?": mostra o diagnóstico do indicador
// e os passos para cada problema encontrado.
export const GoalHelpModal: React.FC<GoalHelpModalProps> = ({ indicator, onClose, onPlanAction, onAjustarMeta }) => {
  useEffect(() => {
    if (!indicator) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [indicator, onClose]);

  if (!indicator) return null;
  const itens = diagnoseIndicator(indicator);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <LifeBuoy className="w-5 h-5 text-amber-600" />
              O que fazer com esta meta?
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">{indicator.title}</p>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {itens.length === 0 ? (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 text-green-800 text-sm">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <p>Tudo certo: as tarefas chegam na meta e estão em dia.</p>
          </div>
        ) : (
          <ol className="space-y-4">
            {itens.map((item, i) => (
              <li key={item.kind} className="p-4 rounded-xl border border-gray-100 bg-gray-50/60">
                <div className="flex items-start gap-3">
                  {/* Número só quando tem mais de um problema */}
                  {itens.length > 1 && (
                    <span className="w-6 h-6 shrink-0 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-semibold text-gray-800">{item.titulo}</h4>
                    <p className="text-sm text-gray-600 mt-0.5">{item.explicacao}</p>
                    <ul className="mt-2 space-y-1 text-sm text-gray-700 list-disc pl-4">
                      {item.passos.map(p => <li key={p}>{p}</li>)}
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => { onClose(); onAjustarMeta(); }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
          >
            <Edit2 className="w-4 h-4" /> Ajustar meta
          </button>
          <button
            type="button"
            onClick={() => { onClose(); onPlanAction(); }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
          >
            <PlusCircle className="w-4 h-4" /> Nova tarefa
          </button>
        </div>
      </div>
    </div>
  );
};
