import React, { useState } from 'react';
import { aceitarCookies, escolhaCookies, recusarCookies } from '../lib/pixel';

// Aviso de cookies (LGPD): pequeno, no rodapé, sem cobrir o botão principal.
// Aparece uma vez; a escolha fica guardada no aparelho.
export const CookieBanner: React.FC = () => {
  const [aberto, setAberto] = useState(() => escolhaCookies() === null);
  if (!aberto) return null;

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 sm:max-w-sm z-[70] rounded-xl border border-gray-200 bg-white shadow-lg p-4 text-sm text-gray-700">
      <p>
        Usamos cookies para medir nossos anúncios.{' '}
        <a href="/privacidade" target="_blank" rel="noopener" className="text-blue-600 underline underline-offset-2">Saiba mais</a>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => { recusarCookies(); setAberto(false); }}
          className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
        >
          Recusar
        </button>
        <button
          type="button"
          onClick={() => { aceitarCookies(); setAberto(false); }}
          className="flex-1 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium"
        >
          Aceitar
        </button>
      </div>
    </div>
  );
};
