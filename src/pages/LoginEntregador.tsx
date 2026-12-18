import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, Eye, EyeOff } from "lucide-react";
import { cpfParaEmail } from "@/lib/format";

const LoginEntregador = () => {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    const nomeTrim = nome.trim();
    if (!nomeTrim || nomeTrim.length < 3) {
      setErro("Digite seu nome completo.");
      return;
    }

    setCarregando(true);

    try {
      // Buscar usuário no cadastros pelo nome e tipo entregador
      const { data, error } = await supabase
        .from("cadastros")
        .select("*")
        .eq("nome_completo", nomeTrim)
        .eq("tipo_usuario", "entregador")
        .single();

      if (error || !data) {
        setErro("Nome não encontrado como entregador no sistema.");
        setCarregando(false);
        return;
      }

      // Tentar login com senha (usando o email gerado a partir do CPF)
      const email = cpfParaEmail(data.cpf);
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

      if (authError) {
        setErro("Senha incorreta.");
        setCarregando(false);
        return;
      }

      setCarregando(false);
      navigate("/tela-entregas");
    } catch (err) {
      setCarregando(false);
      setErro("Houve um erro de conexão. Tente novamente.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F1EC] p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-6">
        <div className="text-center mb-5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 mb-3">
            <Package className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Login Entregador
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Área de confirmação de entregas
          </p>
        </div>

        <form className="space-y-3" onSubmit={handleSubmit}>
          {erro && <p className="text-sm text-destructive text-center">{erro}</p>}

          <div className="space-y-1.5">
            <Label htmlFor="nome">Nome completo</Label>
            <Input
              id="nome"
              type="text"
              placeholder="Digite seu nome completo"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="senha">Senha</Label>
            <div className="relative">
              <Input
                id="senha"
                type={mostrarSenha ? "text" : "password"}
                placeholder="Digite sua senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
              >
                {mostrarSenha ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full rounded-full" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500">
            Já tem conta?{" "}
            <a href="/login" className="text-indigo-600">
              Entrar como cliente
            </a>
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Ainda não tem conta?{" "}
            <a href="/cadastro" className="text-indigo-600">
              Cadastre-se
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginEntregador;
