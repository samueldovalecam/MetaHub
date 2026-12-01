import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { EmailOtpType } from '@supabase/supabase-js';
import { supabase } from '../lib/supabaseClient';

// Destino dos links dos e-mails (confirmação de cadastro e recuperação de senha).
// Os modelos de e-mail do Supabase apontam para
//   https://www.supgest.com/auth/confirm?token_hash={{ .TokenHash }}&type=<tipo>
// e aqui o token é validado com verifyOtp. O link padrão ({{ .ConfirmationURL }})
// não funciona nesta versão do Supabase Auth: o "link token" do e-mail não é salvo.
const TIPOS_VALIDOS: EmailOtpType[] = ['signup', 'email', 'recovery', 'invite', 'magiclink', 'email_change'];

export const AuthConfirm: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const jaExecutou = useRef(false); // o token só pode ser usado uma vez

  useEffect(() => {
    if (jaExecutou.current) return;
    jaExecutou.current = true;

    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get('token_hash');
    const type = params.get('type') as EmailOtpType | null;

    if (!tokenHash || !type || !TIPOS_VALIDOS.includes(type)) {
      setError('Link inválido.');
      return;
    }

    supabase.auth.verifyOtp({ token_hash: tokenHash, type }).then(({ error }) => {
      if (error) {
        setError('Este link é inválido ou já expirou.');
        return;
      }
      navigate(type === 'recovery' ? '/redefinir-senha' : '/app', { replace: true });
    });
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#f8fafc] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
        <img src="/logo.png" alt="Supgest" className="w-24 h-24 object-contain mb-4 mx-auto" />
        {error ? (
          <>
            <p className="text-gray-700 mb-4">{error}</p>
            <a href="/login" className="text-blue-600 hover:underline">
              Voltar para o login
            </a>
          </>
        ) : (
          <div className="flex flex-col items-center gap-3 text-gray-600">
            <Loader2 className="w-6 h-6 animate-spin" />
            <p>Confirmando…</p>
          </div>
        )}
      </div>
    </div>
  );
};
