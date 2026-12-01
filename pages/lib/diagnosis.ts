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
      titulo: 'O plano ainda não tem ações',
      explicacao: 'Meta sem ação é só um desejo. O primeiro passo é decidir o que vai ser feito.',
      passos: [
        'Liste 3 coisas que, se feitas, mais movem este número.',
        'Para cada uma, defina quem faz e até quando.',
        'Estime quanto cada ação deve trazer para a meta.',
      ],
    });
  } else if (faltaPlanejar > 0) {
    itens.push({
      kind: 'plano-curto',
      titulo: `O plano não cobre a meta: faltam ${fmt(faltaPlanejar)}`,
      explicacao: 'Mesmo fazendo todas as ações pendentes, a meta não seria atingida.',
      passos: [
        'Crie uma nova ação que cubra a diferença.',
        'Ou aumente o tamanho de uma ação que já funciona (mais clientes, mais dias, mais canais).',
        'Se a meta for irreal para o prazo, ajuste a meta ou o prazo. Melhor uma meta difícil e possível.',
      ],
    });
  }

  if (atrasadas.length > 0) {
    itens.push({
      kind: 'acoes-atrasadas',
      titulo: `${atrasadas.length} ${atrasadas.length === 1 ? 'ação atrasada' : 'ações atrasadas'}`,
      explicacao: `Atrasadas: ${atrasadas.slice(0, 3).map(a => a.title).join(', ')}${atrasadas.length > 3 ? '…' : ''}.`,
      passos: [
        'Converse com o responsável: o que está travando?',
        'Quebre a ação em tarefas menores, com prazo de poucos dias.',
        'Se a ação não faz mais sentido, exclua e planeje outra no lugar.',
      ],
    });
  }

  const temResultado = ind.measurements.length > 0;
  if (temResultado && concluidas.length > 0 && (ind.plannedValue - ind.currentValue) * direcao > 0) {
    itens.push({
      kind: 'real-abaixo',
      titulo: 'As ações foram feitas, mas o resultado não veio',
      explicacao: `As ações concluídas previam ${fmt(ind.plannedValue)}; o resultado real está em ${fmt(ind.currentValue)}.`,
      passos: [
        'A ação foi bem feita? (ex.: a campanha chegou nas pessoas certas?)',
        'O cliente respondeu? Se não, o problema pode ser oferta, preço ou canal.',
        'A estimativa de cada ação era realista? Ajuste os valores das próximas.',
        'Repita o que trouxe resultado e troque o que não trouxe.',
      ],
    });
  }

  const ultimo = ind.measurements[0];
  const semResultadoRecente = !ultimo || hoje - parseDateOnly(ultimo.measuredAt).getTime() > 30 * 86400000;
  if (semResultadoRecente) {
    itens.push({
      kind: 'sem-resultado',
      titulo: ultimo ? 'Resultado desatualizado' : 'Nenhum resultado real registrado',
      explicacao: 'Sem o número real, não dá para saber se o plano está funcionando.',
      passos: ['Registre o valor real de hoje em "Registrar resultado".', 'Combine um dia fixo do mês para atualizar.'],
    });
  }

  if ((pace.status === 'abaixo' || pace.status === 'vencido') && itens.length === 0) {
    itens.push({
      kind: 'ritmo',
      titulo: pace.status === 'vencido' ? 'O prazo venceu antes da meta' : 'O indicador está abaixo do ritmo',
      explicacao:
        pace.expectedNow !== undefined
          ? `Pelo prazo, já deveria estar em ${fmt(pace.expectedNow)}.`
          : 'A meta não foi atingida no prazo.',
      passos: [
        'Veja quais ações mais trouxeram resultado e faça mais delas.',
        'Planeje uma ação nova para recuperar a diferença.',
        'Se necessário, defina um novo prazo realista e registre o aprendizado.',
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
