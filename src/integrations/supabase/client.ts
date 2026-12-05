import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validação para evitar crash silencioso se env vars não estiverem definidas
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.warn(
    '[Supabase] Variáveis de ambiente VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não definidas. ' +
    'O app funcionará em modo offline (sem autenticação/banco).'
  );
}

// Cria cliente apenas se as credenciais existirem, senão retorna um mock
export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : {
      auth: {
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        signInWithOAuth: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        signUp: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        signInWithOtp: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        signOut: () => Promise.resolve({ error: null }),
        resetPasswordForEmail: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        updateUser: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
      },
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }) }) }),
        insert: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        update: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
        delete: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
      }),
      functions: {
        invoke: () => Promise.resolve({ data: null, error: { message: 'Supabase não configurado' } }),
      },
    } as any;