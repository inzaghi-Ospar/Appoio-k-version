import { useState } from "react";
import { Link } from "react-router-dom";

const Index = () => {
  const [usuario, setUsuario] = useState(null);

  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-[#F4F1EC] p-6">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <h1 className="text-4xl font-bold text-slate-900">Bem-vindo ao Appoio</h1>
        <p className="text-lg text-slate-500">
          Gerencie suas encomendas e entregas com facilidade.
        </p>
      </div>

      {usuario ? (
        <div className="w-full max-w-2xl mt-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Olá, {usuario.nome_completo}!</h2>
          <p className="text-sm text-slate-500">Ainda não fez nenhum pedido</p>

          <div className="mt-8">
            <Link
              to="/cadastro"
              className="bg-indigo-600 text-white px-6 py-3 rounded-full hover:bg-indigo-700 transition-colors"
            >
              Cadastrar
            </Link>
            <Link
              to="/login"
              className="ml-4 text-slate-500 hover:underline"
            >
              Entrar
            </Link>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-2xl mt-8">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">Bem-vindo!</h2>
          <p className="text-lg text-slate-500">
            Faça login ou registre-se para começar a usar o Appoio.
          </p>
          <div className="mt-8">
            <Link
              to="/cadastro"
              className="bg-indigo-600 text-white px-6 py-3 rounded-full hover:bg-indigo-700 transition-colors"
            >
              Cadastrar
            </Link>
            <Link
              to="/login"
              className="ml-4 text-slate-500 hover:underline"
            >
              Entrar
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
