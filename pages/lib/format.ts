import { IndicatorUnit } from '../types';

// Formata o valor de um indicador conforme o tipo de medição.
export const formatIndicatorValue = (val: number, unit: IndicatorUnit): string => {
  if (unit === 'currency') {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  }
  if (unit === 'percent') {
    return `${val.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;
  }
  return val.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
};
