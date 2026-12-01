// Prazos são salvos como 'AAAA-MM-DD'. `new Date('AAAA-MM-DD')` interpreta isso
// como meia-noite UTC, que no Brasil (UTC-3) cai no dia anterior. Aqui a data é
// montada no fuso local, então 20/12 continua 20/12.
export const parseDateOnly = (value: string): Date => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const d = new Date(value);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

// Meia-noite de hoje, no fuso local.
export const startOfToday = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
