// Prazos são salvos como 'AAAA-MM-DD'. `new Date('AAAA-MM-DD')` interpreta isso
// como meia-noite UTC, que no Brasil (UTC-3) cai no dia anterior. Aqui a data é
// montada no fuso local, então 20/12 continua 20/12.
export const parseDateOnly = (value: string): Date => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

// Data curta para mostrar na tela: "12 de dez" ou "dom, 12 de dez".
// Quando não é deste ano, mostra o ano ("12 de dez de 2027") para não confundir.
export const formatarData = (value: string, comDiaDaSemana = false): string => {
  const d = parseDateOnly(value);
  const opcoes: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  if (comDiaDaSemana) opcoes.weekday = 'short';
  if (d.getFullYear() !== new Date().getFullYear()) opcoes.year = 'numeric';
  return d.toLocaleDateString('pt-BR', opcoes).replace(/\./g, '');
};

// Meia-noite de hoje, no fuso local.
export const startOfToday = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
