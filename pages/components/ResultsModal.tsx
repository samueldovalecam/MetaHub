import React, { useEffect, useState } from 'react';
import { X, LineChart, Trash2, Loader2 } from 'lucide-react';
import { Indicator } from '../types';
import { parseDateOnly } from '../lib/dates';

interface ResultsModalProps {
  indicator: Indicator | null;
  onClose: () => void;
  onAdd: (indicatorId: string, value: number, measuredAt: string, note?: string) => Promise<boolean>;
  onDelete: (measurementId: string) => Promise<void>;
  formatValue: (value: number, indicator: Indicator) => string;
}

const hojeISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatarData = (iso: string) =>
  parseDateOnly(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });

// Janela para lançar o resultado real do indicador (ex.: faturamento do mês)
// e ver o histórico. O último resultado vira o "Atual" do cartão.
export const ResultsModal: React.FC<ResultsModalProps> = ({ indicator, onClose, onAdd, onDelete, formatValue }) => {
  const [value, setValue] = useState('');
  const [date, setDate] = useState(hojeISO());
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!indicator) return;
    setValue('');
    setDate(hojeISO());
    setNote('');
    setErro(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [indicator?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!indicator) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (value === '' || !date) return;
    setSaving(true);
    setErro(null);
    const ok = await onAdd(indicator.id, Number(value), date, note.trim() || undefined);
    setSaving(false);
    if (ok) {
      setValue('');
      setNote('');
    } else {
      setErro('Não foi possível salvar. Tente de novo.');
    }
  };

  const temAcoesConcluidas = indicator.actions.some(a => a.completed);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] overflow-y-auto custom-scrollbar"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <LineChart className="w-5 h-5 text-blue-600" />
              Registrar resultado
            </h3>
            <p className="text-sm text-gray-500 mt-0.5">{indicator.title}</p>
          </div>
          <button onClick={onClose} aria-label="Fechar" className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-4">
          Lance o valor real do indicador, como o faturamento fechado do mês. Assim você vê se as ações estão trazendo o resultado esperado.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="resultado-valor" className="block text-sm font-medium text-gray-700 mb-1">
                Valor real {indicator.unit === 'currency' ? '(R$)' : indicator.unit === 'percent' ? '(%)' : ''}
              </label>
              <input
                id="resultado-valor"
                required
                autoFocus
                type="number"
                step="any"
                value={value}
                onChange={e => setValue(e.target.value)}
                placeholder="0"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label htmlFor="resultado-data" className="block text-sm font-medium text-gray-700 mb-1">Data</label>
              <input
                id="resultado-data"
                required
                type="date"
                value={date}
                max={hojeISO()}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-700"
              />
            </div>
          </div>
          <div>
            <label htmlFor="resultado-obs" className="block text-sm font-medium text-gray-700 mb-1">Observação (opcional)</label>
            <input
              id="resultado-obs"
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Ex.: fechamento de novembro"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Salvar resultado
          </button>
        </form>

        <div className="mt-6 grid grid-cols-2 gap-2 text-sm">
          <div className="p-3 rounded-lg bg-gray-50">
            <div className="text-gray-500 text-xs">Valor inicial</div>
            <div className="font-semibold text-gray-800">{formatValue(indicator.initialValue, indicator)}</div>
          </div>
          <div className="p-3 rounded-lg bg-gray-50" title="Valor inicial + contribuição das ações concluídas">
            <div className="text-gray-500 text-xs">Previsto pelas ações</div>
            <div className="font-semibold text-gray-800">
              {temAcoesConcluidas ? formatValue(indicator.plannedValue, indicator) : '—'}
            </div>
          </div>
        </div>

        <h4 className="mt-6 mb-2 text-sm font-semibold text-gray-700">Histórico</h4>
        {indicator.measurements.length === 0 ? (
          <p className="text-sm text-gray-500">Nenhum resultado registrado ainda.</p>
        ) : (
          <ul className="divide-y divide-gray-100 border border-gray-100 rounded-lg">
            {indicator.measurements.map((m, i) => (
              <li key={m.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="text-gray-500 w-20 shrink-0">{formatarData(m.measuredAt)}</span>
                <span className="font-medium text-gray-800">
                  {formatValue(m.value, indicator)}
                  {i === 0 && <span className="ml-2 text-[10px] uppercase tracking-wide text-blue-600 font-semibold">atual</span>}
                </span>
                {m.note && <span className="text-gray-500 truncate flex-1" title={m.note}>{m.note}</span>}
                <button
                  type="button"
                  onClick={() => { if (confirm('Excluir este resultado?')) onDelete(m.id); }}
                  aria-label="Excluir resultado"
                  className="ml-auto text-gray-300 hover:text-red-500 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
