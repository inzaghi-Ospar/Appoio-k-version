import { supabase } from "@/integrations/supabase/client";

export interface Usuario {
  id: string;
  nome_completo: string;
  cpf: string;
  telefone: string;
  tipo_usuario: "cliente" | "entregador" | "admin";
}

const SESSION_KEY = "appoio_usuario";

export function salvarSessao(usuario: Usuario): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
}

export function obterSessao(): Usuario | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Usuario;
  } catch {
    return null;
  }
}

export function limparSessao(): void {
  localStorage.removeItem(SESSION_KEY);
}

/** Faz login buscando o usuário na tabela cadastros por nome e senha */
export async function login(
  nomeCompleto: string,
  senha: string
): Promise<{ usuario: Usuario | null; erro: string | null }> {
  const { data, error } = await supabase
    .from("cadastros")
    .select("*")
    .eq("nome_completo", nomeCompleto.trim())
    .eq("senha", senha)
    .single();

  if (error || !data) {
    return { usuario: null, erro: "Nome ou senha incorretos." };
  }

  const usuario: Usuario = {
    id: data.id,
    nome_completo: data.nome_completo,
    cpf: data.cpf,
    telefone: data.telefone,
    tipo_usuario: data.tipo_usuario as Usuario["tipo_usuario"],
  };

  salvarSessao(usuario);
  return { usuario, erro: null };
}

/** Cadastra um novo usuário na tabela cadastros */
export async function cadastro({
  nome_completo,
  senha,
  cpf,
  telefone,
  tipo_usuario,
}: {
  nome_completo: string;
  senha: string;
  cpf: string;
  telefone: string;
  tipo_usuario: "cliente" | "entregador";
}): Promise<{ erro: string | null }> {
  const { error } = await supabase.from("cadastros").insert([
    {
      nome_completo: nome_completo.trim(),
      senha,
      cpf,
      telefone,
      tipo_usuario,
    },
  ]);

  if (error) {
    return { erro: error.message };
  }

  return { erro: null };
}

/** Busca usuário por nome e CPF (para recuperação de senha) */
export async function buscarPorNomeECpf(
  nomeCompleto: string,
  cpf: string
): Promise<{ encontrado: boolean; erro: string | null }> {
  const { data, error } = await supabase
    .from("cadastros")
    .select("id, nome_completo")
    .eq("nome_completo", nomeCompleto.trim())
    .eq("cpf", cpf)
    .single();

  if (error || !data) {
    return { encontrado: false, erro: "Nome e CPF não conferem com nenhum cadastro." };
  }

  return { encontrado: true, erro: null };
}

/** Atualiza a senha de um usuário identificado por nome + CPF */
export async function redefinirSenha(
  nomeCompleto: string,
  cpf: string,
  novaSenha: string
): Promise<{ erro: string | null }> {
  const { error } = await supabase
    .from("cadastros")
    .update({ senha: novaSenha })
    .eq("nome_completo", nomeCompleto.trim())
    .eq("cpf", cpf);

  if (error) {
    return { erro: error.message };
  }

  return { erro: null };
}

export function logout(): void {
  limparSessao();
}
