/**
 * Autenticação customizada baseada na tabela `cadastros` do Supabase.
 * Não usa Supabase Auth. O fluxo é:
 * - Login: nome_completo + senha
 * - Recuperação de senha: nome_completo + CPF
 * - Sessão armazenada em localStorage
 */

import { supabase } from "@/integrations/supabase/client";

export interface UsuarioSessao {
  id: string;
  nome_completo: string;
  cpf: string;
  telefone: string;
  tipo_usuario: "cliente" | "entregador";
}

const SESSION_KEY = "appoio_usuario";

/** Gera hash SHA-256 da senha */
export async function hashSenha(senha: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(senha);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Verifica se a senha corresponde ao hash */
export async function verificarSenha(senha: string, hash: string): Promise<boolean> {
  const hashSenhaDigitada = await hashSenha(senha);
  return hashSenhaDigitada === hash;
}

/** Salva a sessão do usuário no localStorage */
export function salvarSessao(usuario: UsuarioSessao): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
}

/** Recupera a sessão do usuário do localStorage */
export function obterSessao(): UsuarioSessao | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UsuarioSessao;
  } catch {
    return null;
  }
}

/** Remove a sessão do usuário */
export function limparSessao(): void {
  localStorage.removeItem(SESSION_KEY);
}

/** Faz login buscando por nome_completo na tabela cadastros */
export async function loginPorNome(
  nomeCompleto: string,
  senha: string
): Promise<{ usuario: UsuarioSessao | null; erro: string | null }> {
  const { data, error } = await supabase
    .from("cadastros")
    .select("id, nome_completo, cpf, telefone, tipo_usuario, senha")
    .eq("nome_completo", nomeCompleto.trim())
    .single();

  if (error || !data) {
    return { usuario: null, erro: "Usuário não encontrado." };
  }

  const senhaValida = await verificarSenha(senha, data.senha);
  if (!senhaValida) {
    return { usuario: null, erro: "Senha incorreta." };
  }

  const usuario: UsuarioSessao = {
    id: data.id,
    nome_completo: data.nome_completo,
    cpf: data.cpf,
    telefone: data.telefone,
    tipo_usuario: data.tipo_usuario as "cliente" | "entregador",
  };

  salvarSessao(usuario);
  return { usuario, erro: null };
}

/** Busca usuário por CPF e nome para recuperação de senha */
export async function buscarUsuarioPorCpfENome(
  cpf: string,
  nomeCompleto: string
): Promise<{ id: string | null; erro: string | null }> {
  const digitosCpf = cpf.replace(/\D/g, "");

  const { data, error } = await supabase
    .from("cadastros")
    .select("id, nome_completo, cpf")
    .eq("cpf", digitosCpf)
    .eq("nome_completo", nomeCompleto.trim())
    .single();

  if (error || !data) {
    return { id: null, erro: "CPF e nome não correspondem a nenhum cadastro." };
  }

  return { id: data.id, erro: null };
}

/** Atualiza a senha de um usuário na tabela cadastros */
export async function atualizarSenha(
  usuarioId: string,
  novaSenha: string
): Promise<{ erro: string | null }> {
  const hash = await hashSenha(novaSenha);

  const { error } = await supabase
    .from("cadastros")
    .update({ senha: hash })
    .eq("id", usuarioId);

  if (error) {
    return { erro: "Erro ao atualizar senha. Tente novamente." };
  }

  return { erro: null };
}

/** Verifica se há uma sessão ativa */
export function temSessaoAtiva(): boolean {
  return obterSessao() !== null;
}

/** Retorna o tipo do usuário logado */
export function obterTipoUsuario(): "cliente" | "entregador" | null {
  const usuario = obterSessao();
  return usuario ? usuario.tipo_usuario : null;
}
