import React, { useState } from 'react';
import { CheckSquare, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { rastrear } from '../lib/pixel';
import { origem } from '../lib/origem';

interface LoginProps {
  onLogin?: (userData?: { email: string; phone?: string }) => void;
  initialMode?: 'login' | 'register';
}

export const Login: React.FC<LoginProps> = ({ initialMode = 'login' }) => {
  const [isRegistering, setIsRegistering] = useState(initialMode === 'register');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleForgotPassword = async () => {
    setError(null);
    setInfo(null);
    if (!email) {
      setError('Digite seu e-mail no campo acima e clique de novo em "Esqueci minha senha".');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/redefinir-senha`,
    });
    setLoading(false);
    if (error) {
      setError('Não foi possível enviar o e-mail agora. Tente novamente em alguns minutos.');
    } else {
      setInfo('Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. Confira também a caixa de spam.');
    }
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 2) {
      value = `(${value.slice(0, 2)}) ${value.slice(2)}`;
    }
    if (value.length > 10) {
      value = `${value.slice(0, 10)}-${value.slice(10)}`;
    }

    setPhone(value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);

    try {
      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/app`,
            data: {
              full_name: fullName,
              phone: phone,
              origem: origem(),
            },
          },
        });
        if (error) throw error;
        rastrear('CompleteRegistration');
        if (!data.session) {
          // Confirmação de e-mail ligada: a conta só entra depois de clicar no link.
          setInfo(`Cadastro feito! Enviamos um link de confirmação para ${email}. Abra o e-mail e clique no link para entrar (confira também o spam).`);
          setPassword('');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err: any) {
      const msg: string = err?.message || '';
      const traducoes: Record<string, string> = {
        'Invalid login credentials': 'E-mail ou senha incorretos.',
        'Email not confirmed': 'Confirme seu e-mail antes de entrar. Procure o link que enviamos (confira também o spam).',
        'User already registered': 'Já existe uma conta com esse e-mail. Use "Entrar" ou "Esqueci minha senha".',
      };
      setError(traducoes[msg] || msg || 'Ocorreu um erro ao tentar autenticar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 animate-in fade-in zoom-in duration-300">
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Supgest" className="w-24 h-24 object-contain mb-2 hover:scale-105 transition-transform" />
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Supgest</h1>
          <p className="text-gray-500 text-sm mt-2">Seus objetivos e tarefas em um só lugar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
              {error}
            </div>
          )}
          {info && (
            <div className="p-3 text-sm text-green-700 bg-green-50 rounded-lg border border-green-100">
              {info}
            </div>
          )}

          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="Seu Nome"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="seu@email.com"
            />
          </div>

          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">WhatsApp / Celular</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={handlePhoneChange}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="(00) 90000-0000"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="••••••••"
            />
            {!isRegistering && (
              <div className="flex justify-end mt-2">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                  className="text-xs text-blue-600 hover:text-blue-800 hover:underline disabled:opacity-50"
                >
                  Esqueci minha senha
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-lg shadow-blue-200 transition-all mt-2 flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isRegistering ? 'Cadastrar' : 'Entrar')}
          </button>
          {isRegistering && (
            <p className="text-xs text-gray-500 text-center">
              Ao se cadastrar, você concorda com os{' '}
              <a href="/termos" target="_blank" rel="noopener" className="text-blue-600 hover:underline">Termos de Uso</a>
              {' '}e a{' '}
              <a href="/privacidade" target="_blank" rel="noopener" className="text-blue-600 hover:underline">Política de Privacidade</a>.
            </p>
          )}
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => { setIsRegistering(!isRegistering); setError(null); setInfo(null); }}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            {isRegistering ? 'Já tem uma conta? Entre aqui' : 'Não tem conta? Cadastre-se'}
          </button>
        </div>
      </div >
    </div >
  );
};
