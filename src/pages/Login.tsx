import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { getRateLimitRemainingMs, RATE_LIMITS, formatWaitTime } from "@/lib/rate-limit";
import { cpfParaEmail } from "@/lib/format";

const Login = () => {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    const nomeTrim = nome.trim();
    if (!nomeTrim || nomeTrim.length < 3) {
      setErro("Digite seu nome completo.");
      return;
    }

    // Rate limit check
    const rlKey = `login:${nome.toLowerCase()}`;
    const waitMs = getRateLimitRemainingMs(rlKey, RATE_LIMITS.login);
    if (waitMs > 0) {
      setErro(`Muitas tentativas de login. Tente novamente em ${formatWaitTime(waitMs)}.`);
      return;
    }

    setCarregando(true);

    try {
      // Buscar usuário na tabela cadastros pelo nome
      const { data, error } = await supabase
        .from("cadastros")
        .select("*")
        .eq("nome_completo", nomeTrim)
        .single();

      if (error || !data) {
        setErro("Nome ou senha incorretos.");
        setCarregando(false);
        return;
      }

      // Fazer login no Supabase Auth usando o email gerado a partir do CPF
      const email = cpfParaEmail(data.cpf);
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (authError) {
        setErro("Nome ou senha incorretos.");
        setCarregando(false);
        return;
      }

      setCarregando(false);
      navigate("/tela-inicial");
    } catch (err) {
      setCarregando(false);
      setErro("Houve um erro de conexão. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F1EC] p-6">
      <div className="space-y-8 max-w-md w-full bg-white rounded-xl p-8 shadow-md">
        <h1 className="text-3xl font-bold text-center text-slate-900 mb-6">Login</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <label htmlFor="nome" className="block text-sm font-medium text-slate-700">
              Nome completo
            </label>
            <input
              id="nome"
              type="text"
              placeholder="Digite seu nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-4">
            <label htmlFor="senha" className="block text-sm font-medium text-slate-700">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {erro && <p className="text-sm text-destructive text-center">{erro}</p>}

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-full hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500">
            Ainda não tem conta?{" "}
            <Link to="/cadastro" className="text-indigo-600">
              Cadastre-se
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
