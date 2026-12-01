import React, { useEffect, useState } from 'react';
import { X, CalendarCheck, Loader2, CheckCircle2, ChevronRight } from 'lucide-react';
import { Indicator } from '../types';
import { getIndicatorPace } from '../lib/indicatorStatus';
import { formatIndicatorValue } from '../lib/format';

export interface ReviewEntry {
  value?: number;
  worked: string;
  notWorked: string;
  nextAction?: { title: string; responsible: string; contribution: number; deadline: string };
}

interface ReviewModalProps {
  isOpen: boolean;
  indicators: Indicator[];
  onClose: () => void;
  onSave: (indicatorId: string, entry: ReviewEntry) => Promise<boolean>;
}

const STATUS: Record<string, string> = {
  'sem-prazo': 'Sem prazo definido',
  batida: 'Meta batida',
  'no-ritmo': 'No ritmo',
  abaixo: 'Abaixo do ritmo',
  vencido: 'Prazo vencido',
};

const inputClass = 'w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm';

// Revisão do mês: passa por cada indicador, registra o resultado real,
// o que funcionou / não funcionou e já planeja a próxima ação.
export const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, indicators, onClose, onSave }) => {
  const [step, setStep] = useState(0);
  const [value, setValue] = useState('');
  const [worked, setWorked] = useState('');
  const [notWorked, setNotWorked] = useState('');
  const [actionTitle, setActionTitle] = useState('');
  const [actionResponsible, setActionResponsible] = useState('');
  const [actionContribution, setActionContribution] = useState('');
  const [actionDeadline, setActionDeadline] = useState('');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const limpar = () => {
    setValue(''); setWorked(''); setNotWorked('');
    setActionTitle(''); setActionResponsible(''); setActionContribution(''); setActionDeadline('');
    setErro(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    setStep(0);
    limpar();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null;

  const total = indicators.length;
  const fim = step >= total;
  const ind = indicators[step];

  const avancar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ind) return;
    const temAcao = actionTitle.trim() !== '';
    if (temAcao && (!actionResponsible.trim() || actionContribution === '' || !actionDeadline)) {
      setErro('Para criar a próxima ação, preencha responsável, valor e prazo.');
      return;
    }
    // Os aprendizados ficam na observação do resultado (ou na descrição da próxima ação).
    if (value === '' && !temAcao && (worked.trim() || notWorked.trim())) {
      setErro('Informe o valor real (ou uma próxima ação) para guardar os aprendizados.');
      return;
    }
    const nada = value === '' && !worked.trim() && !notWorked.trim() && !temAcao;
    if (!nada) {
      setSaving(true);
      const ok = await onSave(ind.id, {
        value: value === '' ? undefined : Number(value),
        worked: worked.trim(),
        notWorked: notWorked.trim(),
        nextAction: temAcao
          ? { title: actionTitle.trim(), responsible: actionResponsible.trim(), contribution: Number(actionContribution), deadline: actionDeadline }
          : undefined,
      });
      setSaving(false);
      if (!ok) {
        setErro('Não foi possível salvar. Tente de novo.');
        return;
      }
    }
    limpar();
    setStep(s => s + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-blue-600" />
              Revisão do mês
            </h3>
            {!fim && <p className="text-sm text-gray-500 mt-0.5">Indicador {step + 1} de {total}</p>}
          </div>
          <button onClick={onClose} aria-label="Fechar" className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {total > 0 && (
          <div className="h-1.5 bg-gray-100 rounded-full mb-5 overflow-hidden">
            <div className="h-full bg-blue-600 transition-all" style={{ width: `${(Math.min(step, total) / total) * 100}%` }} />
          </div>
        )}

        {fim ? (
          <div className="text-center py-6">
            <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
            <h4 className="mt-3 text-lg font-semibold text-gray-800">Revisão concluída</h4>
            <p className="mt-1 text-sm text-gray-600">
              Os resultados e aprendizados ficaram no histórico de cada indicador. Combine a próxima revisão para daqui a um mês.
            </p>
            <button onClick={onClose} className="mt-6 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium">
              Voltar aos indicadores
            </button>
          </div>
        ) : (
          <form onSubmit={avancar} className="space-y-4">
            {(() => {
              const pace = getIndicatorPace(ind);
              const fmt = (v: number) => formatIndicatorValue(v, ind.unit);
              return (
                <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="font-semibold text-gray-800">{ind.title}</div>
                  <div className="text-sm text-gray-600 mt-0.5">
                    Atual {fmt(ind.currentValue)} · Meta {fmt(ind.targetValue)} · {STATUS[pace.status]}
                  </div>
                </div>
              );
            })()}

            <div>
              <label htmlFor="rev-valor" className="block text-sm font-medium text-gray-700 mb-1">
                1. Qual o valor real hoje?
              </label>
              <input id="rev-valor" type="number" step="any" value={value} onChange={e => setValue(e.target.value)} placeholder="Deixe em branco se não souber" className={inputClass} />
            </div>

            <div>
              <label htmlFor="rev-funcionou" className="block text-sm font-medium text-gray-700 mb-1">2. O que funcionou este mês?</label>
              <textarea id="rev-funcionou" rows={2} value={worked} onChange={e => setWorked(e.target.value)} placeholder="Ex.: a campanha no WhatsApp trouxe 5 clientes" className={inputClass} />
            </div>

            <div>
              <label htmlFor="rev-naofuncionou" className="block text-sm font-medium text-gray-700 mb-1">3. O que não funcionou?</label>
              <textarea id="rev-naofuncionou" rows={2} value={notWorked} onChange={e => setNotWorked(e.target.value)} placeholder="Ex.: a promoção de terça não teve procura" className={inputClass} />
            </div>

            <div>
              <span className="block text-sm font-medium text-gray-700 mb-1">4. Qual a próxima ação? (opcional)</span>
              <div className="grid gap-2">
                <input type="text" aria-label="Título da próxima ação" value={actionTitle} onChange={e => setActionTitle(e.target.value)} placeholder="O que vai ser feito" className={inputClass} />
                {actionTitle.trim() !== '' && (
                  <div className="grid grid-cols-3 gap-2">
                    <input type="text" aria-label="Responsável" value={actionResponsible} onChange={e => setActionResponsible(e.target.value)} placeholder="Responsável" className={inputClass} />
                    <input type="number" step="any" aria-label="Valor esperado" value={actionContribution} onChange={e => setActionContribution(e.target.value)} placeholder="Valor" className={inputClass} />
                    <input type="date" aria-label="Prazo" value={actionDeadline} onChange={e => setActionDeadline(e.target.value)} className={`${inputClass} text-gray-700`} />
                  </div>
                )}
              </div>
            </div>

            {erro && <p className="text-sm text-red-600">{erro}</p>}

            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {step + 1 < total ? 'Salvar e ir para o próximo' : 'Salvar e concluir'}
              {!saving && <ChevronRight className="w-4 h-4" />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
