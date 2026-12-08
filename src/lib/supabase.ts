import { createClient } from '@supabase/supabase-js';

// Substitua pelos valores do seu projeto Supabase
// Encontre em: Settings > API > Project URL e anon public key
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://SEU_PROJECT_ID.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'SUA_ANON_KEY_AQUI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos para TypeScript
export type Encomenda = {
  id: string;
  codigo: string;
  nome_destinatario: string;
  endereco: string;
  telefone: string;
  status: 'pendente' | 'em_rota' | 'entregue' | 'cancelada';
  cliente_id: string;
  entregador_id?: string;
  created_at: string;
  updated_at: string;
};

export type Usuario = {
  id: string;
  nome_completo: string;
  cpf: string;
  telefone: string;
  tipo_usuario: 'cliente' | 'entregador' | 'admin';
  created_at: string;
};

export type TentativaAcesso = {
  id: string;
  usuario_nome_falhou: string;
  dispositivo_id: string;
  created_at: string;
};