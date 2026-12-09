import React, { useState } from 'react';
import { aceitarCookies, escolhaCookies, recusarCookies } from '../lib/pixel';

// Aviso de cookies (LGPD): uma linha só, centralizada no rodapé, sem cobrir o botão principal.
// Aparece uma vez; a escolha fica guardada no aparelho.
export const CookieBanner: React.FC = () => {
  const [aberto, setAberto] = useState(() => escolhaCookies() === null);
  if (!aberto) return null;

  return (
    <div className="fixed bottom-3 sm:bottom-4 inset-x-0 z-[70] flex justify-center px-3 pointer-events-none">
    <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-gray-200 bg-white shadow-lg px-3 py-2 text-sm text-gray-700">
      <p className="whitespace-nowrap">
        Usamos <a href="/privacidade" target="_blank" rel="noopener" className="text-blue-600 underline underline-offset-2">cookies</a>.
      </p>
      <button
        type="button"
        onClick={() => { recusarCookies(); setAberto(false); }}
        className="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
      >
        Recusar
      </button>
      <button
        type="button"
        onClick={() => { aceitarCookies(); setAberto(false); }}
        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
      >
        Aceitar
      </button>
    </div>
    </div>
  );
};
