import React from 'react';
import { Target, ListChecks, TrendingUp, Plus } from 'lucide-react';

// Primeira tela de quem ainda não tem indicadores: explica o método em 3 passos
// e leva direto para a criação do primeiro indicador.
const PASSOS = [
  {
    icon: Target,
    titulo: '1. Diga o que quer alcançar',
    texto: 'Por exemplo: faturar R$ 100 mil no mês, ou fechar 5 contratos novos. Você coloca quanto é hoje e onde quer chegar.',
  },
  {
    icon: ListChecks,
    titulo: '2. Anote o que vai fazer',
    texto: 'Por exemplo: pedir indicação, retomar orçamentos parados, postar no Instagram. Quem faz, até quando e quanto deve trazer.',
  },
  {
    icon: TrendingUp,
    titulo: '3. Acompanhe',
    texto: 'Marque o que já fez e anote quanto vendeu. O Supgest avisa quando alguma coisa está ficando para trás.',
  },
];

export const EmptyBoard: React.FC<{ onCreate: () => void }> = ({ onCreate }) => (
  <div className="h-full overflow-y-auto custom-scrollbar">
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-16 text-center">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">Bem-vindo ao Supgest</h2>
      <p className="mt-3 text-gray-600">
        Organize o que você quer alcançar e o que fazer para chegar lá, de um jeito simples.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3 text-left">
        {PASSOS.map(({ icon: Icon, titulo, texto }) => (
          <div key={titulo} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
              <Icon className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-800">{titulo}</h3>
            <p className="mt-1 text-sm text-gray-500 leading-relaxed">{texto}</p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onCreate}
        className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-lg shadow-blue-200 transition-colors"
      >
        <Plus className="w-5 h-5" />
        Criar meu primeiro objetivo
      </button>
    </div>
  </div>
);
