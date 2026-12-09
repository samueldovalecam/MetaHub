import { IndicatorUnit } from '../types';
import { TemplateAction } from './templates';
import { parseDateOnly, startOfToday } from './dates';

const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const arredondar = (v: number, unit: IndicatorUnit) =>
  unit === 'percent' ? Math.round(v * 10) / 10 : Math.round(v);

// Transforma as ações do modelo em linhas da tabela `actions`:
// - a contribuição de cada uma é a sua fatia da distância até a meta
//   (negativa em metas de reduzir), e a última fica com o resto para a soma
//   bater exatamente com a meta;
// - os prazos são distribuídos até o prazo da meta (ou de semana em semana).
export const buildTemplateActions = (
  actions: TemplateAction[],
  startValue: number,
  targetValue: number,
  unit: IndicatorUnit,
  targetDate?: string,
  responsavel?: string,
) => {
  const gap = targetValue - startValue;
  // Tarefa com peso zero não ajuda a meta: com uma distância pequena, as fatias
  // que arredondam para zero ficam de fora (a última fica com o resto).
  actions = actions.filter((a, i) => i === actions.length - 1 || arredondar(gap * a.share, unit) !== 0);
  const somaAntes = actions.slice(0, -1).reduce((s, a) => s + arredondar(gap * a.share, unit), 0);
  if (actions.length > 1 && arredondar(gap - somaAntes, unit) === 0) actions = actions.slice(0, -1);
  const hoje = startOfToday();
  const fim = targetDate ? parseDateOnly(targetDate) : null;
  const diasTotais = fim ? Math.max(Math.round((fim.getTime() - hoje.getTime()) / 86400000), actions.length) : actions.length * 7;

  let somado = 0;
  return actions.map((a, i) => {
    const ultima = i === actions.length - 1;
    const contribution = ultima ? arredondar(gap - somado, unit) : arredondar(gap * a.share, unit);
    somado += contribution;
    const prazo = new Date(hoje);
    prazo.setDate(prazo.getDate() + Math.round((diasTotais * (i + 1)) / actions.length));
    return {
      title: a.title,
      description: a.description,
      responsible: responsavel?.trim() || 'A definir',
      contribution,
      deadline: toISO(prazo),
    };
  });
};
