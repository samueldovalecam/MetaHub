
import React, { useEffect, useState } from 'react';
import { UserProfile, PlanType } from '../types';
import { CheckCircle2, XCircle, Zap, Loader2, MessageCircle, Mail } from 'lucide-react';

interface AccountSettingsProps {
  user: UserProfile;
  onUpdatePlan: (plan: PlanType) => void;
  onManageSubscription: () => void;
  onSaveProfile: (data: { name: string; phone: string }) => Promise<boolean>;
  onToggleWeeklySummary: () => void;
  indicatorCount: number;
}

// Mesma máscara do cadastro: (31) 99999-9999
const formatPhone = (raw: string) => {
  let value = raw.replace(/\D/g, '').slice(0, 11);
  if (value.length > 2) value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
  if (value.length > 10) value = `${value.slice(0, 10)}-${value.slice(10)}`;
  return value;
};

const inputClass =
  'w-full px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

export const AccountSettings: React.FC<AccountSettingsProps> = ({ user, onUpdatePlan, onManageSubscription, onSaveProfile, onToggleWeeklySummary, indicatorCount }) => {
  const isPro = user.plan === 'basic';
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ok' | 'erro'>('idle');

  // Atualiza o formulário quando o perfil termina de carregar.
  useEffect(() => {
    setName(user.name);
    setPhone(user.phone || '');
  }, [user.name, user.phone]);

  const changed = name.trim() !== user.name || phone !== (user.phone || '');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setStatus('idle');
    const ok = await onSaveProfile({ name: name.trim(), phone });
    setSaving(false);
    setStatus(ok ? 'ok' : 'erro');
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Minha Conta</h2>

      <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <h3 className="text-lg font-medium text-gray-700 mb-4">Dados Cadastrais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="conta-nome" className="block text-sm font-medium text-gray-500 mb-1">Nome</label>
            <input
              id="conta-nome"
              type="text"
              required
              value={name}
              onChange={(e) => { setName(e.target.value); setStatus('idle'); }}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="conta-email" className="block text-sm font-medium text-gray-500 mb-1">E-mail</label>
            <input
              id="conta-email"
              type="email"
              value={user.email}
              readOnly
              title="O e-mail é usado para entrar e não pode ser alterado aqui."
              className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label htmlFor="conta-telefone" className="block text-sm font-medium text-gray-500 mb-1">WhatsApp / Telefone</label>
            <input
              id="conta-telefone"
              type="tel"
              inputMode="numeric"
              placeholder="(00) 90000-0000"
              value={phone}
              onChange={(e) => { setPhone(formatPhone(e.target.value)); setStatus('idle'); }}
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-6 flex items-center gap-4">
          <button
            type="submit"
            disabled={!changed || saving || !name.trim()}
            className="px-5 py-2 rounded-lg font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Salvar alterações
          </button>
          {status === 'ok' && <span className="text-sm text-green-600">Dados salvos.</span>}
          {status === 'erro' && <span className="text-sm text-red-600">Não foi possível salvar. Tente de novo.</span>}
        </div>
      </form>

      <h3 className="text-lg font-medium text-gray-700 mb-4">Notificações</h3>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 shrink-0 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
            <Mail className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-gray-800">Resumo semanal por e-mail</h4>
            <p className="text-sm text-gray-500">Toda segunda: situação das metas, ações atrasadas e ações da semana.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={user.weeklySummary}
            aria-label="Receber resumo semanal por e-mail"
            onClick={onToggleWeeklySummary}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${user.weeklySummary ? 'bg-blue-600' : 'bg-gray-200'}`}
          >
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${user.weeklySummary ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 shrink-0 bg-green-100 rounded-full flex items-center justify-center text-green-600">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-gray-800">Resumo de pendências e atrasos no WhatsApp</h4>
            <p className="text-sm text-gray-500">Estamos preparando este recurso para o Plano Pro. Avisaremos quando estiver disponível.</p>
          </div>
          <span className="shrink-0 px-2 py-1 bg-amber-50 text-amber-700 text-xs font-semibold rounded-full">Em breve</span>
        </div>
      </div>

      <h3 className="text-lg font-medium text-gray-700 mb-4">Planos e Assinaturas</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Free Plan */}
        <div
          className={`relative rounded-2xl p-6 border-2 transition-all ${user.plan === 'free'
            ? 'border-blue-500 bg-blue-50/30'
            : 'border-gray-200 bg-white'
            }`}
        >
          {user.plan === 'free' && (
            <div className="absolute top-4 right-4 text-blue-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          )}
          <div className="mb-4">
            <h4 className="text-xl font-bold text-gray-800">Plano Grátis</h4>
            <p className="text-gray-500 text-sm mt-1">Para quem está começando</p>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-6">R$ 0<span className="text-sm font-normal text-gray-500">/mês</span></div>

          <ul className="space-y-3">
            <li className="flex items-start text-sm text-gray-600">
              <div className="mr-3 mt-0.5 text-green-500"><CheckCircle2 className="w-4 h-4" /></div>
              <span>Criar até <strong>2 indicadores</strong></span>
            </li>
            <li className="flex items-start text-sm text-gray-600">
              <div className="mr-3 mt-0.5 text-blue-500"><CheckCircle2 className="w-4 h-4" /></div>
              <span>Ações, subtarefas e responsáveis sem limite</span>
            </li>
            <li className="flex items-start text-sm text-gray-400">
              <div className="mr-3 mt-0.5 text-red-400"><XCircle className="w-4 h-4" /></div>
              <span>Sem notificações via WhatsApp</span>
            </li>
          </ul>

          <button
            type="button"
            disabled={!isPro}
            onClick={() => onUpdatePlan('free')}
            className={`mt-8 w-full py-2 rounded-lg font-medium transition-colors ${!isPro
              ? 'bg-blue-100 text-blue-700 cursor-default'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
          >
            {!isPro ? 'Plano Atual' : 'Cancelar assinatura'}
          </button>

          {user.plan === 'free' && indicatorCount > 2 && (
            <div className="mt-4 p-3 bg-amber-50 text-amber-700 text-xs rounded-lg border border-amber-100">
              Atenção: Você tem {indicatorCount} indicadores ativos. O limite deste plano é 2.
            </div>
          )}
        </div>

        {/* Basic Plan */}
        <div
          onClick={isPro ? undefined : () => onUpdatePlan('basic')}
          className={`relative rounded-2xl p-6 border-2 transition-all ${isPro
            ? 'border-blue-500 bg-blue-50/30'
            : 'border-gray-200 bg-white hover:border-blue-200 cursor-pointer'
            }`}
        >
          {user.plan === 'basic' && (
            <div className="absolute top-4 right-4 text-blue-600">
              <CheckCircle2 className="w-6 h-6" />
            </div>
          )}
          <div className="absolute -top-3 left-6 px-3 py-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs font-bold rounded-full flex items-center shadow-sm">
            <Zap className="w-3 h-3 mr-1" fill="currentColor" /> RECOMENDADO
          </div>

          <div className="mb-4 mt-2">
            <h4 className="text-xl font-bold text-gray-800">Plano Pro</h4>
            <p className="text-gray-500 text-sm mt-1">Para expandir seus controles</p>
          </div>
          <div className="text-3xl font-bold text-gray-900 mb-6">R$ 29<span className="text-sm font-normal text-gray-500">/mês</span></div>
          <p className="-mt-4 mb-6 text-xs text-gray-500">Preço único por empresa, sem cobrança por usuário.</p>

          <ul className="space-y-3">
            <li className="flex items-start text-sm text-gray-600">
              <div className="mr-3 mt-0.5 text-green-500"><CheckCircle2 className="w-4 h-4" /></div>
              <span><strong>Indicadores ilimitados</strong></span>
            </li>
            <li className="flex items-start text-sm text-gray-600">
              <div className="mr-3 mt-0.5 text-green-500"><CheckCircle2 className="w-4 h-4" /></div>
              <span>Notificações via WhatsApp (em breve)</span>
            </li>
            <li className="flex items-start text-sm text-gray-600">
              <div className="mr-3 mt-0.5 text-blue-500"><CheckCircle2 className="w-4 h-4" /></div>
              <span>Todas as funcionalidades do Grátis</span>
            </li>
          </ul>

          <button className={`mt-8 w-full py-2 rounded-lg font-medium transition-colors ${user.plan === 'basic'
            ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
            : 'bg-gray-800 text-white hover:bg-gray-900'
            }`}>
            {user.plan === 'basic' ? 'Plano Atual' : 'Assinar Pro'}
          </button>
        </div>
      </div>

      {isPro && (
        <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="font-medium text-gray-800">Gerenciar assinatura</h4>
            <p className="text-sm text-gray-500">
              Veja suas faturas, troque o cartão ou cancele. Ao cancelar, o Plano Pro continua até o fim do período já pago.
            </p>
          </div>
          <button
            type="button"
            onClick={onManageSubscription}
            className="shrink-0 px-4 py-2 rounded-lg font-medium bg-gray-800 text-white hover:bg-gray-900 transition-colors"
          >
            Abrir portal de pagamento
          </button>
        </div>
      )}
    </div>
  );
};
