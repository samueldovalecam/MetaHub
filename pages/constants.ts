
import { UserProfile } from './types';

export const INITIAL_USER: UserProfile = {
  name: '',
  email: '',
  phone: '',
  plan: 'free',
  whatsappNotifications: false,
  weeklySummary: true,
};

// Link de pagamento do Plano Pro. Defina VITE_STRIPE_CHECKOUT_URL na hospedagem
// com o link da conta Stripe da Supgest; o valor abaixo é o link da conta Stripe Supgest (Plano Pro R$ 20/mês).
export const STRIPE_CHECKOUT_URL: string =
  ((import.meta as any).env || {}).VITE_STRIPE_CHECKOUT_URL || 'https://buy.stripe.com/bJedR2h2M1RbaM76y58Ra00';

// Portal do cliente da Stripe (conta Supgest): o assinante entra com o e-mail e
// pode ver faturas, trocar o cartão e cancelar (o cancelamento vale no fim do período pago).
export const STRIPE_PORTAL_URL: string =
  ((import.meta as any).env || {}).VITE_STRIPE_PORTAL_URL || 'https://billing.stripe.com/p/login/bJedR2h2M1RbaM76y58Ra00';
