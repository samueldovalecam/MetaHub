import { Indicator } from '../types';
import { getIndicatorPace, semQuemFaz } from './indicatorStatus';
import { parseDateOnly, startOfToday } from './dates';
import { formatIndicatorValue } from './format';

// Diagnóstico simples de "por que a meta não está batendo", com o que fazer
// em cada caso. É o método do consultor transformado em perguntas e passos.
// Textos curtos e com palavras do dia a dia: quem lê pode não ter costume
// com gestão nem com textos longos.

export type DiagnosisKind = 'sem-acoes' | 'plano-curto' | 'acoes-atrasadas' | 'sem-responsavel' | 'ritmo';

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
      titulo: 'As tarefas não bastam para chegar na meta',
      explicacao: 'Mesmo fazendo todas, não chega na meta.',
      passos: [
        'Anote mais uma tarefa para cobrir o que falta.',
        'Se a meta está alta demais para o tempo que tem, ajuste a meta.',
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
        'Se a pessoa não tem tempo, passe para outra.',
        'Se não faz mais sentido, apague.',
      ],
    });
  }

  const semDono = ind.actions.filter(semQuemFaz);
  if (semDono.length > 0) {
    itens.push({
      kind: 'sem-responsavel',
      titulo: semDono.length === 1 ? '1 tarefa sem quem faz' : `${semDono.length} tarefas sem quem faz`,
      explicacao: `${semDono.slice(0, 3).map(a => a.title).join(', ')}${semDono.length > 3 ? '…' : ''}.`,
      passos: [
        'Abra a tarefa e escreva o nome de quem vai fazer.',
        'Tarefa sem dono costuma ficar para depois.',
      ],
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
  return diagnoseIndicator(ind).length > 0 || pace.status === 'abaixo' || pace.status === 'vencido';
};
