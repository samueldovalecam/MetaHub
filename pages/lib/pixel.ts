// Pixel da Meta com consentimento (LGPD). O código do Pixel fica no index.html
// e começa "revogado" até a pessoa aceitar os cookies no aviso (CookieBanner).

const CHAVE = 'supgest_cookies';

const fbq = (...args: unknown[]) => {
  const f = (window as any).fbq;
  if (typeof f === 'function') f(...args);
};

export const escolhaCookies = (): 'aceito' | 'recusado' | null => {
  try {
    const v = localStorage.getItem(CHAVE);
    return v === 'aceito' || v === 'recusado' ? v : null;
  } catch {
    return null;
  }
};

export const aceitarCookies = () => {
  try { localStorage.setItem(CHAVE, 'aceito'); } catch { /* sem armazenamento */ }
  fbq('consent', 'grant');
  // A visita desta página foi bloqueada antes do aceite: conta agora.
  fbq('track', 'PageView');
};

export const recusarCookies = () => {
  try { localStorage.setItem(CHAVE, 'recusado'); } catch { /* sem armazenamento */ }
  fbq('consent', 'revoke');
};

// Evento para os anúncios (só é enviado se a pessoa aceitou os cookies).
export const rastrear = (evento: string, dados?: Record<string, unknown>) => {
  if (dados) fbq('track', evento, dados);
  else fbq('track', evento);
};
