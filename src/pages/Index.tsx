import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { AtivarNotificacoes } from "@/components/AtivarNotificacoes";

interface Usuario {
  id: string;
  nome_completo: string;
  tipo_usuario: string;
}

interface Encomenda {
  codigo: string;
  nome_destinatario: string;
  status: string;
}

const Index = () => {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [encomenda, setEncomenda] = useState<Encomenda | null>(null);

  useEffect(() => {
    const carregarUsuario = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUsuario({
          id: user.id,
          nome_completo: user.user_metadata?.nome_completo || "Usuário",
          tipo_usuario: user.user_metadata?.tipo_usuario || "cliente",
        });
      }
    };

    carregarUsuario();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUsuario({
          id: session.user.id,
          nome_completo: session.user.user_metadata?.nome_completo || "Usuário",
          tipo_usuario: session.user.user_metadata?.tipo_usuario || "cliente",
        });
      } else {
        setUsuario(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (usuario?.tipo_usuario === "cliente") {
      const carregarEncomenda = async () => {
        const { data: encomendas } = await supabase
          .from("encomendas")
          .select("*")
          .eq("cliente_id", usuario.id)
          .order("created_at", { ascending: false })
          .limit(1);

        if (encomendas && encomendas.length > 0) {
          setEncomenda(encomendas[0] as Encomenda);
        }
      };

      carregarEncomenda();
    }
  }, [usuario]);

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
          {usuario.tipo_usuario === "cliente" ? (
            <div className="bg-indigo-50 rounded p-4 mt-4">
              <h3 className="font-bold">Seu pedido atual:</h3>
              {encomenda ? (
                <div className="mt-2">
                  <p className="text-sm text-slate-500">Pedido #{encomenda.codigo}</p>
                  <p className="text-sm text-slate-500">Destinatário: {encomenda.nome_destinatario}</p>
                  <p className="text-sm text-slate-500">Status: {encomenda.status}</p>
                </div>
              ) : (
                <p className="text-sm text-slate-500 mt-2">Nenhum pedido em andamento</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">Ainda não fez nenhum pedido</p>
          )}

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

          <div className="mt-6">
            <AtivarNotificacoes />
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

          <div className="mt-6">
            <AtivarNotificacoes />
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
