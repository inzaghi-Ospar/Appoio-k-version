import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  PackageCheck,
  User,
  Camera,
  Plus,
  Search,
  X,
  Trash2,
  Clock,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { limparSessao } from "@/lib/auth";

type Aba = "pendentes" | "historico" | "perfil";

const TelaEntregas = () => {
  const navigate = useNavigate();
  const [abaAtiva, setAbaAtiva] = useState<Aba>("pendentes");
  const [mostrarConfirmacaoLogout, setMostrarConfirmacaoLogout] = useState(false);
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [mostrarModalAdicionar, setMostrarModalAdicionar] = useState(false);
  const [nomesSelecionados, setNomesSelecionados] = useState<string[]>([]);
  const [encomendas, setEncomendas] = useState<any[]>([]);
  const [nomeBusca, setNomeBusca] = useState("");

  // Carregar encomendas ao montar
  useEffect(() => {
    const carregarEncomendas = async () => {
      const { data, error } = await supabase
        .from("encomendas")
        .select("*")
        .order("created_at", { ascending: false });

      if (data) {
        setEncomendas(data);
      }
      if (error) console.error("Erro ao carregar encomendas:", error);
    };

    carregarEncomendas();
  }, []);

  const adicionarNomeLista = (nomeCompleto: string) => {
    if (!nomeCompleto.trim()) return;
    if (nomesSelecionados.includes(nomeCompleto.trim())) return;
    setNomesSelecionados([...nomesSelecionados, nomeCompleto.trim()]);
  };

  const removerNomeLista = (nomeRemover: string) => {
    setNomesSelecionados(nomesSelecionados.filter((n) => n !== nomeRemover));
  };

  const handleFotoPerfil = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setFotoPerfil(objectUrl);
  };

  const handleLogout = async () => {
    limparSessao();
    navigate("/login-entregador");
  };

  return (
    <div className="min-h-screen bg-[#F4F1EC] pb-16">
      <div className="w-full max-w-sm mx-auto">
        <div className="flex items-center justify-between mb-6 p-4">
          <button
            type="button"
            onClick={() => setMostrarConfirmacaoLogout(true)}
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>

        <div className="px-4">
          {abaAtiva === "pendentes" && (
            <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Encomendas pendentes
                </h2>
                <Button
                  onClick={() => setMostrarModalAdicionar(true)}
                  className="rounded-full bg-indigo-600 hover:bg-indigo-700 text-white"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Adicionar
                </Button>
              </div>

              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 mb-4">
                  <Package className="w-7 h-7" />
                </div>
                <p className="text-sm text-slate-500">
                  Nenhuma encomenda pendente no momento.
                </p>
              </div>
            </div>
          )}

          {abaAtiva === "historico" && (
            <div className="bg-white rounded-3xl shadow-xl p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Histórico de entregas
              </h2>

              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mb-4">
                  <PackageCheck className="w-7 h-7" />
                </div>
                <p className="text-sm text-slate-500">
                  Nenhuma entrega confirmada no momento.
                </p>
              </div>
            </div>
          )}

          {abaAtiva === "historico" && (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white rounded-xl shadow-sm">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Destinatário</th>
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Status</th>
                    <th className="p-4 text-left text-xs font-medium text-slate-500">Data</th>
                  </tr>
                </thead>
                <tbody>
                  {encomendas.map((encomenda) => (
                    <tr key={encomenda.id} className="border-b border-slate-100">
                      <td className="p-4 font-medium text-slate-900">{encomenda.nome_destinatario || "N/A"}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded text-xs ${encomenda.status === "entregue" ? "bg-emerald-100 text-emerald-600" : "bg-indigo-100 text-indigo-600"}`}>
                          {encomenda.status || "Pendente"}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-500">{encomenda.created_at ? new Date(encomenda.created_at).toLocaleDateString() : "N/A"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {abaAtiva === "perfil" && (
            <div className="bg-white rounded-3xl shadow-xl p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Perfil</h2>
              <div className="flex flex-col items-center mb-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center overflow-hidden">
                    {fotoPerfil ? (
                      <img
                        src={fotoPerfil}
                        alt="Foto de profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-12 h-12 text-indigo-600" />
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    id="foto-perfil-entregador"
                    onChange={handleFotoPerfil}
                  />
                  <label
                    htmlFor="foto-perfil-entregador"
                    className="absolute bottom-0 right-0 bg-indigo-600 text-white rounded-full p-2 cursor-pointer hover:bg-indigo-700 transition-colors"
                  >
                    <Camera className="w-4 h-4" />
                  </label>
                </div>
                <p className="text-sm text-slate-500 mt-3">Entregador</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200">
        <div className="max-w-sm mx-auto flex items-center justify-around py-2">
          <button
            onClick={() => setAbaAtiva("pendentes")}
            className={`flex flex-col items-center gap-1 p-2 ${abaAtiva === "pendentes" ? "text-indigo-600" : "text-slate-400"}`}
          >
            <Package className="w-6 h-6" />
            <span className="text-xs">Pendentes</span>
          </button>
          <button
            onClick={() => setAbaAtiva("historico")}
            className={`flex flex-col items-center gap-1 p-2 ${abaAtiva === "historico" ? "text-indigo-600" : "text-slate-400"}`}
          >
            <PackageCheck className="w-6 h-6" />
            <span className="text-xs">Histórico</span>
          </button>
          <button
            onClick={() => setAbaAtiva("perfil")}
            className={`flex flex-col items-center gap-1 p-2 ${abaAtiva === "perfil" ? "text-indigo-600" : "text-slate-400"}`}
          >
            <User className="w-6 h-6" />
            <span className="text-xs">Perfil</span>
          </button>
        </div>
      </div>

      {mostrarModalAdicionar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => {
            setMostrarModalAdicionar(false);
            setNomeBusca("");
            setNomesSelecionados([]);
          }}
        >
          <div
            className="bg-white rounded-3xl shadow-xl p-6 w-full max-w-sm mx-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Adicionar encomendas
              </h3>
              <button
                type="button"
                onClick={() => {
                  setMostrarModalAdicionar(false);
                  setNomeBusca("");
                  setNomesSelecionados([]);
                }}
                className="text-slate-400 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Nome do destinatário
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Digite o nome..."
                    value={nomeBusca}
                    onChange={(e) => setNomeBusca(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!nomeBusca.trim()) return;
                    adicionarNomeLista(nomeBusca.trim());
                  }}
                  disabled={!nomeBusca.trim() || nomesSelecionados.includes(nomeBusca.trim())}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Adicionar à lista
                </button>
              </div>

              {nomesSelecionados.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-500">
                      Nomes para adicionar ({nomesSelecionados.length})
                    </span>
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                    {nomesSelecionados.map((nomeItem, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between px-3 py-2.5 border-b border-slate-100 last:border-b-0 bg-slate-50"
                      >
                        <span className="text-sm text-slate-700 truncate">
                          {nomeItem}
                        </span>
                        <button
                          type="button"
                          onClick={() => removerNomeLista(nomeItem)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMostrarModalAdicionar(false);
                    setNomeBusca("");
                    setNomesSelecionados([]);
                  }}
                  className="flex-1 py-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMostrarModalAdicionar(false);
                    setNomeBusca("");
                    setNomesSelecionados([]);
                  }}
                  disabled={nomesSelecionados.length === 0}
                  className="flex-1 py-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirmar ({nomesSelecionados.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TelaEntregas;
