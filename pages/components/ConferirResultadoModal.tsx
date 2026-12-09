import React, { useEffect, useState } from 'react';
import { X, ClipboardCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { Indicator } from '../types';
import { formatIndicatorValue } from '../lib/format';

// PDCA, etapa de checar: quando todas as tarefas foram feitas, o dono confere
// se o resultado veio de verdade.
// - Veio: padroniza (repetir o que deu certo).
// - Não veio: corrige quanto cada tarefa trouxe e anota uma contramedida.

interface Props {
  indicator: Indicator | null;
  onClose: () => void;
  onConfirmar: (indicatorId: string) => Promise<boolean>;
  onVerFeitas: () => void;
  onNovaTarefa: () => void;
}

export const ConferirResultadoModal: React.FC<Props> = ({ indicator, onClose, onConfirmar, onVerFeitas, onNovaTarefa }) => {
  const [etapa, setEtapa] = useState<'pergunta' | 'sim' | 'nao'>('pergunta');
  const [salvando, setSalvando] = useState(false);

  // Volta para a pergunta só quando abre de novo (não quando os dados recarregam
  // depois de salvar; antes isso apagava a resposta e voltava para a pergunta).
  const aberto = !!indicator;
  useEffect(() => {
    if (!aberto) return;
    setEtapa('pergunta');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aberto]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!indicator) return null;
  const fmt = (v: number) => formatIndicatorValue(v, indicator.unit);

  // Sim: marca como conferido (sai do menu, vira "Meta batida!").
  // Não: não marca; ao corrigir quanto as tarefas trouxeram, o cartão mostra o que falta.
  const responder = async (veio: boolean) => {
    if (!veio) { setEtapa('nao'); return; }
    setSalvando(true);
    const ok = await onConfirmar(indicator.id);
    setSalvando(false);
    if (ok) setEtapa('sim');
  };

  const botao = 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium transition-colors';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-blue-600" />
              Conferir resultado
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">{indicator.title}</p>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {etapa === 'pergunta' && (
          <>
            <p className="text-sm text-gray-700 leading-relaxed">
              Você fez todas as tarefas. Pelas tarefas, o número chegou em <b>{fmt(indicator.currentValue)}</b>
, e o objetivo era {fmt(indicator.targetValue)}.
            </p>
            <p className="mt-3 text-base font-semibold text-gray-900">O número de verdade chegou lá?</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" disabled={salvando} onClick={() => responder(false)} className={`${botao} border border-gray-300 text-gray-700 hover:bg-gray-50`}>
                Não chegou
              </button>
              <button type="button" disabled={salvando} onClick={() => responder(true)} className={`${botao} bg-blue-600 hover:bg-blue-700 text-white`}>
                {salvando && <Loader2 className="w-4 h-4 animate-spin" />} Sim, chegou
              </button>
            </div>
          </>
        )}

        {etapa === 'sim' && (
          <>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-green-50 text-green-800 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <p>Meta batida! O que deu certo aqui, faça do mesmo jeito nas próximas metas.</p>
            </div>
            <button type="button" onClick={onClose} className={`${botao} mt-5 bg-blue-600 hover:bg-blue-700 text-white`}>
              OK
            </button>
          </>
        )}

        {etapa === 'nao' && (
          <>
            <p className="text-sm text-gray-700">Acontece. Faça assim:</p>
            <ol className="mt-2 space-y-1.5 text-sm text-gray-700 list-decimal pl-5">
              <li>Abra cada tarefa feita e corrija quanto ela trouxe de verdade.</li>
              <li>Pense no que foi diferente entre o que você planejou e o que aconteceu de verdade.</li>
              <li>Anote uma nova tarefa para cobrir o que falta.</li>
            </ol>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { onClose(); onVerFeitas(); }} className={`${botao} border border-gray-300 text-gray-700 hover:bg-gray-50`}>
                Ver tarefas feitas
              </button>
              <button type="button" onClick={() => { onClose(); onNovaTarefa(); }} className={`${botao} bg-blue-600 hover:bg-blue-700 text-white`}>
                Nova tarefa
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
