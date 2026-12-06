import { Indicator } from '../types';
import { getIndicatorPace } from './indicatorStatus';
import { parseDateOnly, startOfToday } from './dates';
import { formatIndicatorValue } from './format';

// Diagnóstico simples de "por que a meta não está batendo", com o que fazer
// em cada caso. É o método do consultor transformado em perguntas e passos.
// Textos curtos e com palavras do dia a dia: quem lê pode não ter costume
// com gestão nem com textos longos.

export type DiagnosisKind = 'sem-acoes' | 'plano-curto' | 'acoes-atrasadas' | 'real-abaixo' | 'sem-resultado' | 'ritmo';

export interface DiagnosisItem {
  kind: DiagnosisKind;
  titulo: string;
  explicacao: string;
  passos: string[];
}

export const diagnoseIndicator = (ind: Indicator): DiagnosisItem[] => {
  const fmt = (v: number) => formatIndicatorValue(v, ind.unit);
  const direcao = ind.targetValue >= ind.initialValue ? 1 : -1;
  const hoje = startOfToday().getTime();
  const pendentes = ind.actions.filter(a => !a.completed);
  const concluidas = ind.actions.filter(a => a.completed);
  const pendenteContrib = pendentes.reduce((s, a) => s + a.contribution, 0);
  const faltaPlanejar = (ind.targetValue - ind.currentValue - pendenteContrib) * direcao;
  const atrasadas = pendentes.filter(a => a.deadline && parseDateOnly(a.deadline).getTime() < hoje);
  const pace = getIndicatorPace(ind);
  const itens: DiagnosisItem[] = [];

  if (ind.actions.length === 0) {
    itens.push({
      kind: 'sem-acoes',
      titulo: 'Nenhuma tarefa anotada',
      explicacao: 'Sem tarefas, a meta não sai do papel.',
      passos: [
        'Anote 3 coisas que podem ajudar a chegar na meta.',
        'Diga quem faz cada uma e até quando.',
        'Diga quanto cada uma deve trazer.',
      ],
    });
  } else if (faltaPlanejar > 0) {
    itens.push({
      kind: 'plano-curto',
      titulo: `As tarefas não bastam: faltam ${fmt(faltaPlanejar)}`,
      explicacao: 'Mesmo fazendo todas, não chega na meta.',
      passos: [
        'Anote mais uma tarefa para cobrir o que falta.',
        'Ou repita o que já deu certo.',
        'Se a meta estiver alta demais para o prazo, mude a meta ou o prazo.',
      ],
    });
  }

  if (atrasadas.length > 0) {
    itens.push({
      kind: 'acoes-atrasadas',
      titulo: `${atrasadas.length} ${atrasadas.length === 1 ? 'tarefa atrasada' : 'tarefas atrasadas'}`,
      explicacao: `${atrasadas.slice(0, 3).map(a => a.title).join(', ')}${atrasadas.length > 3 ? '…' : ''}.`,
      passos: [
        'Pergunte a quem faz: o que está travando?',
        'Divida em partes menores, com prazo curto.',
        'Se não faz mais sentido, apague e anote outra.',
      ],
    });
  }

  const temResultado = ind.measurements.length > 0;
  if (temResultado && concluidas.length > 0 && (ind.plannedValue - ind.currentValue) * direcao > 0) {
    itens.push({
      kind: 'real-abaixo',
      titulo: 'As tarefas trouxeram menos que o previsto',
      explicacao: `Era para estar em ${fmt(ind.plannedValue)}, mas está em ${fmt(ind.currentValue)}.`,
      passos: [
        'A tarefa foi bem feita? (ex.: a promoção chegou nos clientes certos?)',
        'Os clientes não responderam? Mude a oferta, o preço ou onde divulga.',
        'Nas próximas tarefas, coloque um valor mais pé no chão.',
        'O que deu certo, faça de novo. O que não deu resultados, troque por outra ideia.',
      ],
    });
  }

  const ultimo = ind.measurements[0];
  const semResultadoRecente = !ultimo || hoje - parseDateOnly(ultimo.measuredAt).getTime() > 30 * 86400000;
  if (semResultadoRecente) {
    itens.push({
      kind: 'sem-resultado',
      titulo: ultimo ? 'Resultado desatualizado' : 'Nenhum resultado anotado',
      explicacao: 'Sem o número real, não dá para saber se está funcionando.',
      passos: ['Toque em "Anotar resultado" e coloque o número de hoje.', 'Escolha um dia do mês para sempre atualizar.'],
    });
  }

  if ((pace.status === 'abaixo' || pace.status === 'vencido') && itens.length === 0) {
    itens.push({
      kind: 'ritmo',
      titulo: pace.status === 'vencido' ? 'O prazo acabou e a meta não veio' : 'Abaixo do esperado para hoje',
      explicacao:
        pace.status !== 'vencido' && pace.expectedNow !== undefined
          ? `Era para estar em ${fmt(pace.expectedNow)} hoje.`
          : 'A meta não foi alcançada no prazo.',
      passos: [
        'Faça mais das tarefas que deram mais resultado.',
        'Anote uma tarefa nova para recuperar.',
        'Se precisar, marque um novo prazo possível.',
      ],
    });
  }

  return itens;
};

// Quando vale mostrar o botão "O que fazer?" no cartão.
export const needsHelp = (ind: Indicator): boolean => {
  const pace = getIndicatorPace(ind);
  if (pace.status === 'batida') return false;
  return diagnoseIndicator(ind).some(d => d.kind !== 'sem-resultado') || pace.status === 'abaixo' || pace.status === 'vencido';
};
