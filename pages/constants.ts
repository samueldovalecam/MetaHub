
import { Indicator, UserProfile } from './types';

export const INITIAL_USER: UserProfile = {
  name: 'Usuário Supgest',
  email: 'usuario@supgest.com',
  phone: '(11) 99999-9999',
  plan: 'free',
  whatsappNotifications: false,
};

// TODO: Substitua pelo LINK DE PAGAMENTO gerado no painel do Stripe
// Product Name: Plano Pro (Recorrente)
// Price ID: Utilizando Link Gerado Manualmente
// Link de pagamento do Plano Pro. Defina VITE_STRIPE_CHECKOUT_URL na hospedagem
// com o link da conta Stripe da Supgest; o valor abaixo é o link da conta Stripe Supgest (Plano Pro R$ 20/mês).
export const STRIPE_CHECKOUT_URL: string =
  ((import.meta as any).env || {}).VITE_STRIPE_CHECKOUT_URL || 'https://buy.stripe.com/bJedR2h2M1RbaM76y58Ra00';

// Portal do cliente da Stripe (conta Supgest): o assinante entra com o e-mail e
// pode ver faturas, trocar o cartão e cancelar (o cancelamento vale no fim do período pago).
export const STRIPE_PORTAL_URL: string =
  ((import.meta as any).env || {}).VITE_STRIPE_PORTAL_URL || 'https://billing.stripe.com/p/login/bJedR2h2M1RbaM76y58Ra00';

export const INITIAL_INDICATORS: Indicator[] = [
  {
    id: '1',
    title: 'Faturamento Mensal',
    unit: 'currency',
    initialValue: 100000,
    currentValue: 100000,
    targetValue: 150000,
    actions: [
      {
        id: 'a1',
        title: 'Fechar contrato Enterprise',
        completed: false,
        contribution: 30000,
        deadline: '2024-12-15',
        responsible: 'Usuário',
        subTasks: [],
      },
      {
        id: 'a2',
        title: 'Upsell na base atual',
        completed: false,
        contribution: 20000,
        deadline: '2024-12-20',
        responsible: 'Usuário',
        subTasks: [],
      }
    ],
  },
];
