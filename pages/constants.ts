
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
// com o link da conta Stripe da Supgest; o valor abaixo é o link da conta Stripe Supgest
// (Plano Pro R$ 29/mês por empresa, plink_1Uhswg7b5ziOTQCphvbN8qJW, desde 01/12/2026).
export const STRIPE_CHECKOUT_URL: string =
  ((import.meta as any).env || {}).VITE_STRIPE_CHECKOUT_URL || 'https://buy.stripe.com/5kQfZah2MdzT7zV7C98Ra01';

// Portal do cliente da Stripe (conta Supgest): o assinante entra com o e-mail e
// pode ver faturas, trocar o cartão e cancelar (o cancelamento vale no fim do período pago).
export const STRIPE_PORTAL_URL: string =
  ((import.meta as any).env || {}).VITE_STRIPE_PORTAL_URL || 'https://billing.stripe.com/p/login/bJedR2h2M1RbaM76y58Ra00';
