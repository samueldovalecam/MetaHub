
import { createClient } from '@supabase/supabase-js';

// Valores vêm das variáveis de ambiente da hospedagem (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
// Os padrões abaixo são públicos (chave anon) e servem só de fallback.
const env = (import.meta as any).env || {};
const supabaseUrl: string = env.VITE_SUPABASE_URL || 'https://pjtbosqolgykjgvzhsnh.supabase.co';
const supabaseAnonKey: string = env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBqdGJvc3FvbGd5a2pndnpoc25oIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2NDIzMjIsImV4cCI6MjA4MDIxODMyMn0.6f4_g3P32syx1BFke9LCDx5BstQncF4iDeh6XpiwdCg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
