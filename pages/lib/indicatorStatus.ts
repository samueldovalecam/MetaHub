import { Indicator } from '../types';
import { parseDateOnly, startOfToday } from './dates';

export type PaceStatus = 'sem-prazo' | 'batida' | 'no-ritmo' | 'abaixo' | 'vencido';

export interface IndicatorPace {
  status: PaceStatus;
  daysLeft?: number; // dias até o prazo (negativo = vencido)
  expectedNow?: number; // onde o indicador deveria estar hoje, pelo ritmo
  progress: number; // 0..1 (pode passar de 1)
  prazo?: string; // data usada como prazo (YYYY-MM-DD)
  prazoPelasTarefas?: boolean; // true quando não há prazo definido e vale a última tarefa
  ritmoPeloPlano?: boolean; // true quando o esperado de hoje vem das tarefas com data já passada
}

// Prazo do objetivo: o definido pelo usuário ou, se não houver, a data da última tarefa.
export const getPrazoEfetivo = (indicator: Indicator): { data: string; pelasTarefas: boolean } | null => {
  if (indicator.targetDate) return { data: indicator.targetDate, pelasTarefas: false };
  const datas = indicator.actions.map(a => a.deadline).filter((d): d is string => !!d).sort();
  return datas.length ? { data: datas[datas.length - 1], pelasTarefas: true } : null;
};

const DIA = 24 * 60 * 60 * 1000;

// Calcula se o indicador está no ritmo para bater a meta no prazo.
// Funciona para metas de aumentar (faturamento) e de reduzir (custos):
// o progresso é medido na direção da meta.
export const getIndicatorPace = (indicator: Indicator): IndicatorPace => {
  const { initialValue, currentValue, targetValue, startDate } = indicator;
  const total = targetValue - initialValue;
  const progress = total === 0 ? 1 : (currentValue - initialValue) / total;

  if (progress >= 1) return { status: 'batida', progress, prazo: getPrazoEfetivo(indicator)?.data };
  const prazoEfetivo = getPrazoEfetivo(indicator);
  if (!prazoEfetivo) return { status: 'sem-prazo', progress };
  const targetDate = prazoEfetivo.data;
  const extra = { prazo: targetDate, prazoPelasTarefas: prazoEfetivo.pelasTarefas };

  const hoje = startOfToday().getTime();
  const fim = parseDateOnly(targetDate).getTime();
  const inicio = Math.min(parseDateOnly(startDate).getTime(), fim);
  const daysLeft = Math.round((fim - hoje) / DIA);

  if (hoje > fim) return { status: 'vencido', daysLeft, progress, ...extra };

  // Pelo plano: a meta é a soma do que cada tarefa traz. Até hoje, o número já
  // deveria ter subido o que as tarefas com data já passada prometiam.
  const comData = indicator.actions.filter(a => a.deadline);
  if (comData.length > 0) {
    const vencidas = comData.filter(a => parseDateOnly(a.deadline!).getTime() < hoje);
    const expectedNow = initialValue + vencidas.reduce((s, a) => s + a.contribution, 0);
    const direcao = total >= 0 ? 1 : -1;
    // Pequena tolerância (2% da meta) para arredondamentos.
    const abaixo = (expectedNow - currentValue) * direcao > Math.abs(total) * 0.02;
    return { status: abaixo ? 'abaixo' : 'no-ritmo', daysLeft, expectedNow, progress, ritmoPeloPlano: true, ...extra };
  }

  // Sem tarefas com data: ritmo linear entre o início e o prazo.
  const duracao = fim - inicio;
  const tempoPassado = duracao <= 0 ? 1 : Math.min(Math.max((hoje - inicio) / duracao, 0), 1);
  const expectedNow = initialValue + total * tempoPassado;

  // Tolerância de 10 pontos percentuais antes de acusar atraso.
  const status: PaceStatus = progress + 0.1 >= tempoPassado ? 'no-ritmo' : 'abaixo';
  return { status, daysLeft, expectedNow, progress, ...extra };
};
