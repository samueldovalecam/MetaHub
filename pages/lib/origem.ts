// De qual anúncio a pessoa veio (parâmetros utm do link do anúncio).
// Fica só nesta aba (sessionStorage) e vai junto com o cadastro da conta.

const CHAVE = 'supgest_origem';
const CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

export const guardarOrigem = () => {
  try {
    const p = new URLSearchParams(window.location.search);
    const o: Record<string, string> = {};
    for (const k of CAMPOS) {
      const v = p.get(k);
      if (v) o[k] = v.slice(0, 100);
    }
    if (Object.keys(o).length) sessionStorage.setItem(CHAVE, JSON.stringify(o));
  } catch { /* sem armazenamento */ }
};

export const origem = (): Record<string, string> => {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE) || '{}');
  } catch {
    return {};
  }
};
