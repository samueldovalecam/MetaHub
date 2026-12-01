import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle } from 'lucide-react';

const LARGURA = 224; // px (w-56)
const MARGEM = 8; // distância mínima da borda da tela

// Ícone de alerta com uma caixa flutuante. A caixa é desenhada no <body>
// (portal, position: fixed), então não é cortada pelo cartão do indicador,
// que tem overflow-hidden. Abre ao passar o mouse e ao tocar (celular).
export const WarningTooltip: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const iconRef = useRef<HTMLButtonElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number; arrowLeft: number } | null>(null);

  const open = () => {
    const r = iconRef.current?.getBoundingClientRect();
    if (!r) return;
    const centro = r.left + r.width / 2;
    const left = Math.min(Math.max(centro - 16, MARGEM), window.innerWidth - LARGURA - MARGEM);
    setPos({ top: r.bottom + 8, left, arrowLeft: centro - left - 4 });
  };
  const close = () => setPos(null);

  // Fecha ao rolar a tela, redimensionar ou tocar fora.
  useEffect(() => {
    if (!pos) return;
    const fechar = () => close();
    const fora = (e: Event) => {
      if (!iconRef.current?.contains(e.target as Node)) close();
    };
    window.addEventListener('scroll', fechar, true);
    window.addEventListener('resize', fechar);
    document.addEventListener('pointerdown', fora);
    return () => {
      window.removeEventListener('scroll', fechar, true);
      window.removeEventListener('resize', fechar);
      document.removeEventListener('pointerdown', fora);
    };
  }, [pos]);

  return (
    <>
      <button
        ref={iconRef}
        type="button"
        aria-label={title}
        className="shrink-0 cursor-help focus:outline-none"
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
        // Só abre: no celular o toque dispara mouseenter + click, e alternar
        // aqui fechava a caixa na hora. Fecha ao tocar fora ou rolar.
        onClick={open}
      >
        <AlertCircle className="w-5 h-5 text-amber-500" />
      </button>
      {pos &&
        createPortal(
          <div
            role="tooltip"
            style={{ position: 'fixed', top: pos.top, left: pos.left, width: LARGURA }}
            className="z-[100] p-2.5 bg-gray-800 text-white text-xs rounded-lg shadow-lg border border-gray-700 pointer-events-none"
          >
            <div className="font-semibold mb-1 text-amber-300">{title}</div>
            {children}
            <div
              style={{ left: pos.arrowLeft }}
              className="absolute bottom-full border-4 border-transparent border-b-gray-800"
            />
          </div>,
          document.body
        )}
    </>
  );
};
