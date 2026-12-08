import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Plus, Search, Trash2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

interface Usuario {
  id: string;
  nome_completo: string;
  cpf: string;
  telefone: string;
  tipo_usuario: string;
}

const TelaAdmin = () => {
  const navigate = useNavigate();
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [usuarioEditando, setUsuarioEditando] = useState<Usuario | null>(null);
  const [form, setForm] = useState({
    nome_completo: "",
    cpf: "",
    telefone: "",
    tipo_usuario: "cliente",
  });
  const [confirmarExclusao, setConfirmarExclusao] = useState<Usuario | null>(null);

  const carregarUsuarios = async () => {
    const { data, error } = await supabase
      .from("cadastros")
      .select("*")
      .order("nome_completo", { ascending: true });

    if (error) {
      console.error("Erro ao carregar usuários:", error);
      return;
    }
    setUsuarios(data || []);
  };

  useEffect(() => {
    carregarUsuarios();
  }, []);

  const abrirModalCriar = () => {
    setUsuarioEditando(null);
    setForm({
      nome_completo: "",
      cpf: "",
      telefone: "",
      tipo_usuario: "cliente",
    });
    setModalAberto(true);
  };

  const abrirModalEditar = (usuario: Usuario) => {
    setUsuarioEditando(usuario);
    setForm({
      nome_completo: usuario.nome_completo,
      cpf: usuario.cpf,
      telefone: usuario.telefone,
      tipo_usuario: usuario.tipo_usuario,
    });
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setUsuarioEditando(null);
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (usuarioEditando) {
        const { error } = await supabase
          .from("cadastros")
          .update({
            nome_completo: form.nome_completo,
            cpf: form.cpf,
            telefone: form.telefone,
            tipo_usuario: form.tipo_usuario,
          })
          .eq("id", usuarioEditando.id);

        if (error) {
          console.error("Erro ao atualizar usuário:", error);
          return;
        }
      } else {
        const { error } = await supabase
          .from("cadastros")
          .insert({
            nome_completo: form.nome_completo,
            cpf: form.cpf,
            telefone: form.telefone,
            tipo_usuario: form.tipo_usuario,
          });

        if (error) {
          console.error("Erro ao inserir usuário:", error);
          return;
        }
      }

      fecharModal();
      carregarUsuarios();
    } catch (err) {
      console.error("Erro ao salvar usuário:", err);
    }
  };

  const handleExcluir = async (usuario: Usuario) => {
    try {
      const { error } = await supabase
        .from("cadastros")
        .delete()
        .eq("id", usuario.id);

      if (error) {
        console.error("Erro ao excluir usuário:", error);
        return;
      }

      carregarUsuarios();
    } catch (err) {
      console.error("Erro ao excluir usuário:", err);
    }
  };

  const usuariosFiltrados = usuarios.filter(
    (u) =>
      u.nome_completo.toLowerCase().includes(busca.toLowerCase()) ||
      u.cpf.toLowerCase().includes(busca.toLowerCase()) ||
      u.tipo_usuario.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F4F1EC] p-4">
      <div className="w-full max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6 p-4">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Painel Admin
          </h1>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Gerenciar usuários
            </h2>
            <Button
              onClick={abrirModalCriar}
              className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              <Plus className="w-4 h-4 mr-1" /> Novo usuário
            </Button>
          </div>

          <div className="space-y-3 mb-4">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                placeholder="Buscar por nome, CPF ou tipo..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
          </div>

          {usuariosFiltrados.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded-xl shadow-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Nome</th>
                    <th className="p-4 text-left text-xs font-medium text-slate-500">CPF</th>
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Telefone</th>
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Tipo</th>
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {usuariosFiltrados.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100">
                      <td className="p-4 font-medium text-slate-900">{u.nome_completo}</td>
                      <td className="p-4 text-sm text-slate-500">{u.cpf}</td>
                      <td className="p-4 text-sm text-slate-500">{u.telefone}</td>
                      <td className="p-4 text-sm text-slate-500">
                        {u.tipo_usuario === "cliente" ? "Cliente" : "Entregador"}
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => abrirModalEditar(u)}
                            className="rounded bg-indigo-100 text-indigo-600 hover:bg-indigo-200 text-sm"
                          >
                            <Pencil className="w-3 h-3 mr-1" /> Editar
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => setConfirmarExclusao(u)}
                            className="rounded bg-red-100 text-red-600 hover:bg-red-200 text-sm"
                          >
                            <Trash2 className="w-3 h-3 mr-1" /> Excluir
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-8">
              Nenhum usuário encontrado.
            </p>
          )}
        </div>

        {modalAberto && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={fecharModal}
          >
            <div
              className="bg-white rounded-3xl shadow-xl w-full max-w-md mx-auto p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-slate-900 mb-6">
                {usuarioEditando ? "Editar usuário" : "Novo usuário"}
              </h3>

              <form className="space-y-4" onSubmit={handleSalvar}>
                <div className="space-y-2">
                  <Label htmlFor="nomeCompleto">Nome completo</Label>
                  <Input
                    id="nomeCompleto"
                    placeholder="Digite o nome completo"
                    value={form.nome_completo}
                    onChange={(e) => setForm({ ...form, nome_completo: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cpf">CPF</Label>
                  <Input
                    id="cpf"
                    placeholder="000.000.000-00"
                    value={form.cpf}
                    onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="telefone">Telefone</Label>
                  <Input
                    id="telefone"
                    placeholder="(00) 00000-0000"
                    value={form.telefone}
                    onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tipoUsuario">Tipo de usuário</Label>
                  <select
                    id="tipoUsuario"
                    className="w-full p-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={form.tipo_usuario}
                    onChange={(e) => setForm({ ...form, tipo_usuario: e.target.value })}
                  >
                    <option value="cliente">Cliente</option>
                    <option value="entregador">Entregador</option>
                  </select>
                </div>

                <Button type="submit" className="w-full rounded-full">
                  {usuarioEditando ? "Atualizar" : "Criar"}
                </Button>
              </form>
            </div>
          </div>
        )}

        {confirmarExclusao && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setConfirmarExclusao(null)}
          >
            <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm mx-auto p-6">
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                Excluir usuário?
              </h3>
              <p className="text-sm text-slate-500 mb-6">
                Tem certeza que deseja excluir {confirmarExclusao.nome_completo}?
              </p>
              <div className="flex gap-3">
                <Button
                  onClick={() => setConfirmarExclusao(null)}
                  className="flex-1 rounded-full border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={() => {
                    handleExcluir(confirmarExclusao);
                    setConfirmarExclusao(null);
                  }}
                  className="flex-1 rounded-full bg-red-600 hover:bg-red-700 text-white"
                >
                  Excluir
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TelaAdmin;
