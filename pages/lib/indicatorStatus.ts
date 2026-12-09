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

// PDCA (checar): tudo feito e meta batida pelas tarefas, mas o dono ainda não
// conferiu se o resultado veio de verdade (ou fez outra tarefa depois de conferir).
export const precisaConferirResultado = (indicator: Indicator, status: PaceStatus): boolean => {
  const acoes = indicator.actions;
  if (status !== 'batida' || acoes.length === 0 || !acoes.every(a => a.completed)) return false;
  const ultimaFeita = acoes.reduce((m, a) => (a.completedAt && a.completedAt > m ? a.completedAt : m), '');
  return !indicator.conferidoEm || (!!ultimaFeita && ultimaFeita > indicator.conferidoEm);
};

// As tarefas pendentes, somadas ao que já foi feito, não chegam na meta.
export const tarefasNaoBastam = (indicator: Indicator): boolean => {
  const direcao = indicator.targetValue >= indicator.initialValue ? 1 : -1;
  const pendente = indicator.actions.filter(a => !a.completed).reduce((s, a) => s + a.contribution, 0);
  return (indicator.targetValue - indicator.currentValue - pendente) * direcao > 0;
};

// Tarefa por fazer sem o nome de quem faz (as ideias prontas criam com "A definir"
// quando a conta não tem nome). Toda tarefa precisa de um responsável.
export const semQuemFaz = (a: Indicator['actions'][number]): boolean => {
  const r = (a.responsible || '').trim().toLowerCase();
  return !a.completed && (r === '' || r === 'a definir');
};

// Cor da situação, igual à frase do cartão (usada no menu lateral).
export type CorSituacao = 'verde' | 'amarelo' | 'vermelho' | 'azul' | 'cinza';
export const corSituacao = (indicator: Indicator): CorSituacao => {
  const { status } = getIndicatorPace(indicator);
  if (status === 'batida') return precisaConferirResultado(indicator, status) ? 'azul' : 'verde';
  if (status === 'vencido') return 'vermelho';
  if (status === 'abaixo') return 'amarelo';
  if (status === 'no-ritmo') return tarefasNaoBastam(indicator) || indicator.actions.some(semQuemFaz) ? 'amarelo' : 'verde';
  return 'cinza';
};

// Concluído: meta batida e resultado já conferido.
export const objetivoConcluido = (indicator: Indicator): boolean => {
  const { status } = getIndicatorPace(indicator);
  return status === 'batida' && !precisaConferirResultado(indicator, status);
};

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
