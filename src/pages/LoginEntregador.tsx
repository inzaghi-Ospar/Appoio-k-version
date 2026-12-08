import { useState } from "react";
import { Link } from "react-router-dom";
import { Package, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LoginEntregador = () => {
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");

    if (!cpf || !senha) {
      setErro("Preencha todos os campos.");
      return;
    }

    setCarregando(true);
    setTimeout(() => {
      setCarregando(false);
      setErro("Funcionalidade de login temporariamente indisponível.");
    }, 1000);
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
            <Label htmlFor="cpf">CPF</Label>
            <Input
              id="cpf"
              type="text"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              maxLength={14}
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
                onClick={() => setMostrarSenha((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                tabIndex={-1}
              >
                {mostrarSenha ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full rounded-full" disabled={carregando}>
            {carregando ? "Entrando..." : "Entrar"}
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => (window.location.href = "/login")}
            >
              Voltar
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full border-indigo-600 text-indigo-600 hover:bg-indigo-50"
              onClick={() => (window.location.href = "/login")}
            >
              Login Normal
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            className="w-full text-sm text-slate-500 hover:text-slate-800"
            onClick={() => (window.location.href = "/esqueci-senha")}
          >
            Esqueceu sua senha?
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-slate-500">
            Já tem conta?{" "}
            <Link to="/login" className="text-indigo-600">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginEntregador;
