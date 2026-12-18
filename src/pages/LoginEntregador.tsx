import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Package, Eye, EyeOff } from "lucide-react";
import { loginPorNome } from "@/lib/auth";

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
    if (!nomeTrim || nomeTrim.length < 2) {
      setErro("Digite seu nome completo (nome e sobrenome).");
      return;
    }

    if (!senha) {
      setErro("Digite sua senha.");
      return;
    }

    setCarregando(true);

    try {
      const { usuario, erro: erroLogin } = await loginPorNome(nomeTrim, senha);

      if (erroLogin || !usuario) {
        setErro(erroLogin || "Nome ou senha incorretos.");
        setCarregando(false);
        return;
      }

      // Verificar se é entregador
      if (usuario.tipo_usuario !== "entregador") {
        setErro("Este usuário está cadastrado como cliente, não como entregador.");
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
            Já tem conta?{ " " }
            <a href="/login" className="text-indigo-600">
              Entrar como cliente
            </a>
          </p>
          <p className="text-sm text-slate-500 mt-2">
            Ainda não tem conta?{ " " }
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