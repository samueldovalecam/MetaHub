import { Indicator } from '../types';
import { getIndicatorPace } from './indicatorStatus';
import { parseDateOnly, startOfToday } from './dates';
import { formatIndicatorValue } from './format';

// Diagnóstico simples de "por que a meta não está batendo", com o que fazer
// em cada caso. É o método do consultor transformado em perguntas e passos.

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
      titulo: 'Ainda não tem nenhuma tarefa anotada',
      explicacao: 'Meta sem tarefa é só um desejo. O primeiro passo é decidir o que vai ser feito.',
      passos: [
        'Liste 3 coisas que, se feitas, mais movem este número.',
        'Para cada uma, defina quem faz e até quando.',
        'Pense em quanto cada uma deve trazer.',
      ],
    });
  } else if (faltaPlanejar > 0) {
    itens.push({
      kind: 'plano-curto',
      titulo: `O que você anotou não é suficiente: faltam ${fmt(faltaPlanejar)}`,
      explicacao: 'Mesmo fazendo todas as tarefas que faltam, a meta não seria alcançada.',
      passos: [
        'Anote mais uma tarefa que cubra a diferença.',
        'Ou faça mais do que já está funcionando (mais dias de promoção, mais clientes avisados).',
        'Se a meta for irreal para o prazo, ajuste a meta ou o prazo. Melhor uma meta difícil e possível.',
      ],
    });
  }

  if (atrasadas.length > 0) {
    itens.push({
      kind: 'acoes-atrasadas',
      titulo: `${atrasadas.length} ${atrasadas.length === 1 ? 'tarefa atrasada' : 'tarefas atrasadas'}`,
      explicacao: `Atrasadas: ${atrasadas.slice(0, 3).map(a => a.title).join(', ')}${atrasadas.length > 3 ? '…' : ''}.`,
      passos: [
        'Converse com quem ficou de fazer: o que está travando?',
        'Divida a tarefa em etapas menores, com prazo de poucos dias.',
        'Se a tarefa não faz mais sentido, apague e anote outra no lugar.',
      ],
    });
  }

  const temResultado = ind.measurements.length > 0;
  if (temResultado && concluidas.length > 0 && (ind.plannedValue - ind.currentValue) * direcao > 0) {
    itens.push({
      kind: 'real-abaixo',
      titulo: 'As tarefas foram feitas, mas o resultado não veio',
      explicacao: `As tarefas feitas deveriam trazer ${fmt(ind.plannedValue)}, mas o número real está em ${fmt(ind.currentValue)}.`,
      passos: [
        'A tarefa foi bem feita? (ex.: a promoção chegou nas pessoas certas?)',
        'Os clientes responderam? Se não, talvez seja a oferta, o preço ou o lugar onde você divulgou.',
        'O quanto cada tarefa ia trazer era realista? Ajuste nas próximas.',
        'O que deu certo, faça de novo. O que não trouxe cliente, troque por outra ideia.',
      ],
    });
  }

  const ultimo = ind.measurements[0];
  const semResultadoRecente = !ultimo || hoje - parseDateOnly(ultimo.measuredAt).getTime() > 30 * 86400000;
  if (semResultadoRecente) {
    itens.push({
      kind: 'sem-resultado',
      titulo: ultimo ? 'Resultado antigo' : 'Nenhum resultado anotado',
      explicacao: 'Sem o número de verdade, não dá para saber se está funcionando.',
      passos: ['Anote o número de hoje em "Anotar resultado".', 'Combine um dia fixo do mês para atualizar.'],
    });
  }

  if ((pace.status === 'abaixo' || pace.status === 'vencido') && itens.length === 0) {
    itens.push({
      kind: 'ritmo',
      titulo: pace.status === 'vencido' ? 'O prazo acabou antes de chegar na meta' : 'Está ficando para trás',
      explicacao:
        pace.expectedNow !== undefined
          ? `Pelo prazo, já deveria estar em ${fmt(pace.expectedNow)}.`
          : 'A meta não foi atingida no prazo.',
      passos: [
        'Veja quais tarefas mais trouxeram resultado e faça mais delas.',
        'Anote uma tarefa nova para recuperar a diferença.',
        'Se precisar, defina um novo prazo possível e anote o que aprendeu.',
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
