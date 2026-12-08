import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { parseDateOnly, startOfToday } from '../lib/dates';

// Calendário em janelinha, no estilo do Google Tarefas: mês no topo com setas,
// dias em grade, hoje marcado com contorno e o dia escolhido em azul.
// Abre presa ao botão que chamou (anchor) e fecha ao escolher, clicar fora ou Esc.

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const paraISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

interface DatePickerProps {
  anchor: HTMLElement | null;
  value: string; // AAAA-MM-DD ou ''
  onChange: (value: string) => void;
  onClose: () => void;
}

const LARGURA = 288;

export const DatePicker: React.FC<DatePickerProps> = ({ anchor, value, onChange, onClose }) => {
  const hoje = startOfToday();
  const escolhido = value ? parseDateOnly(value) : null;
  const inicio = escolhido || hoje;
  const [mes, setMes] = useState(new Date(inicio.getFullYear(), inicio.getMonth(), 1));
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const caixaRef = useRef<HTMLDivElement>(null);

  // Posição: embaixo do botão; se não couber, em cima. Sempre dentro da tela.
  useLayoutEffect(() => {
    if (!anchor) return;
    const posicionar = () => {
      const r = anchor.getBoundingClientRect();
      const altura = caixaRef.current?.offsetHeight || 330;
      const cabeEmbaixo = r.bottom + 6 + altura <= window.innerHeight - 8;
      const top = cabeEmbaixo ? r.bottom + 6 : Math.max(8, r.top - 6 - altura);
      const left = Math.min(Math.max(8, r.left), window.innerWidth - LARGURA - 8);
      setPos({ top, left });
    };
    posicionar();
    window.addEventListener('resize', posicionar);
    window.addEventListener('scroll', posicionar, true);
    return () => {
      window.removeEventListener('resize', posicionar);
      window.removeEventListener('scroll', posicionar, true);
    };
  }, [anchor]);

  useEffect(() => {
    const fora = (e: MouseEvent) => {
      const alvo = e.target as Node;
      if (caixaRef.current?.contains(alvo) || anchor?.contains(alvo)) return;
      onClose();
    };
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', tecla, true);
    return () => {
      document.removeEventListener('mousedown', fora);
      document.removeEventListener('keydown', tecla, true);
    };
  }, [anchor, onClose]);

  // Dias do mês, começando no domingo da primeira semana.
  const primeiroDia = mes.getDay();
  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celulas: (Date | null)[] = [
    ...Array.from({ length: primeiroDia }, () => null),
    ...Array.from({ length: diasNoMes }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1)),
  ];

  const mudarMes = (delta: number) => setMes(new Date(mes.getFullYear(), mes.getMonth() + delta, 1));
  const mesmoDia = (a: Date | null, b: Date | null) => !!a && !!b && a.getTime() === b.getTime();

  return createPortal(
    <div
      ref={caixaRef}
      role="dialog"
      aria-label="Escolher data"
      className="fixed z-[60] rounded-2xl bg-white shadow-xl ring-1 ring-black/5 p-3 select-none animate-in fade-in zoom-in-95 duration-100"
      style={{ width: LARGURA, top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
    >
      <div className="flex items-center justify-between px-1 mb-2">
        <span className="text-sm font-medium text-gray-800">
          <span className="capitalize">{MESES[mes.getMonth()]}</span> de {mes.getFullYear()}
        </span>
        <div className="flex">
          <button type="button" onClick={() => mudarMes(-1)} aria-label="Mês anterior" className="p-1.5 rounded-full text-gray-600 hover:bg-gray-100">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => mudarMes(1)} aria-label="Próximo mês" className="p-1.5 rounded-full text-gray-600 hover:bg-gray-100">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-xs font-medium text-gray-500 mb-1">
        {SEMANA.map((d, i) => <span key={i} className="h-8 leading-8">{d}</span>)}
      </div>

      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {celulas.map((dia, i) => {
          if (!dia) return <span key={i} />;
          const sel = mesmoDia(dia, escolhido);
          const ehHoje = mesmoDia(dia, hoje);
          return (
            <button
              key={i}
              type="button"
              onClick={() => { onChange(paraISO(dia)); onClose(); }}
              aria-label={dia.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}
              aria-pressed={sel}
              className={`mx-auto w-9 h-9 rounded-full text-sm transition-colors ${
                sel
                  ? 'bg-[#0B57D0] text-white font-medium'
                  : ehHoje
                  ? 'text-[#0B57D0] font-semibold ring-1 ring-[#0B57D0] hover:bg-blue-50'
                  : dia < hoje
                  ? 'text-gray-400 hover:bg-gray-100'
                  : 'text-gray-800 hover:bg-gray-100'
              }`}
            >
              {dia.getDate()}
            </button>
          );
        })}
      </div>

      {value && (
        <div className="flex justify-end mt-2 pt-2 border-t border-gray-100">
          <button
            type="button"
            onClick={() => { onChange(''); onClose(); }}
            className="text-sm text-gray-600 px-3 py-1.5 rounded-full hover:bg-gray-100"
          >
            Limpar
          </button>
        </div>
      )}
    </div>,
    document.body
  );
};
