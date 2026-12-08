import { useState } from "react";
import { Link } from "react-router-dom";

const Login = () => {
  const [cpf, setCpf] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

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
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F1EC] p-6">
      <div className="space-y-8 max-w-md w-full bg-white rounded-xl p-8 shadow-md">
        <h1 className="text-3xl font-bold text-center text-slate-900 mb-6">Login</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <label htmlFor="cpf" className="block text-sm font-medium text-slate-700">
              CPF
            </label>
            <input
              id="cpf"
              type="text"
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              maxLength="14"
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
