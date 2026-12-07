import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { formatarCpf, validarCpf } from "@/lib/format";
import { getRateLimitRemainingMs, formatWaitTime, RATE_LIMITS } from "@/lib/rate-limit";

const EsqueciSenha = () => {
  const navigate = useNavigate();
  const [cpf, setCpf] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [erroCpf, setErroCpf] = useState("");
  const [erroNome, setErroNome] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const [senhaEncontrada, setSenhaEncontrada] = useState<{ nome: string; senha: string } | null>(null);
  const [carregando, setCarregando] = useState(false);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validar CPF
    const digitosCpf = cpf.replace(/\D/g, "");
    if (!digitosCpf || digitosCpf.length !== 11) {
      setErroCpf("CPF inválido. Digite um CPF com 11 dígitos.");
      return;
    }
    if (!validarCpf(cpf)) {
      setErroCpf("CPF inválido. Digite um CPF válido.");
      return;
    }
    setErroCpf("");

    // Validar nome
    const nomeTrim = nomeCompleto.trim();
    if (nomeTrim.length < 3) {
      setErroNome("Digite seu nome completo (nome e sobrenome).");
      return;
    }
    setErroNome("");

    // Verificar rate limit
    const rlKey = `password-reset:${digitosCpf}:${nomeTrim.toLowerCase()}`;
    const waitMs = getRateLimitRemainingMs(rlKey, RATE_LIMITS.passwordReset);
    if (waitMs > 0) {
      setErroGeral(`Muitas tentativas. Tente novamente em ${formatWaitTime(waitMs)}.`);
      setCarregando(false);
      return;
    }

    try {
      // Buscar usuário no banco pelo CPF e nome
      const { data: usuarioData, error } = await supabase
        .from("cadastros")
        .select("nome_completo, cpf, senha")
        .eq("cpf", digitosCpf)
        .maybeSingle();

      if (error) {
        setErroGeral("Erro ao buscar usuário. Tente novamente.");
        return;
      }

      if (!usuarioData) {
        setErroGeral("Nenhum usuário encontrado com este CPF.");
        return;
      }

      // Verificar se o nome cadastrado corresponde ao informado
      if (usuarioData.nome_completo.toLowerCase() !== nomeTrim.toLowerCase()) {
        setErroGeral("Nenhum usuário encontrado com este CPF e nome.");
        return;
      }

      // Mostrar a senha cadastrada
      setSenhaEncontrada({
        nome: usuarioData.nome_completo,
        senha: usuarioData.senha,
      });
    } catch (err: any) {
      setErroGeral(err?.message || "Erro inesperado. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

  if (senhaEncontrada) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F1EC] p-4">
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>

          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 mb-4">
              <Mail className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Senha Encontrada
            </h1>
          </div>

          <div className="bg-indigo-50 rounded-xl p-6 text-center">
            <p className="text-sm text-slate-500 mb-4">
              Usuário cadastrado: {senhaEncontrada.nome}
            </p>

            <div className="space-y-4">
              <p className="text-lg font-medium text-indigo-600">
                Senha:{" "}
                <span
                  onClick={() => navigator.clipboard.writeText(senhaEncontrada.senha)}
                  className="text-indigo-600 underline cursor-pointer"
                  title="Copiar senha"
                >
                  {senhaEncontrada.senha}
                </span>
              </p>
              <p className="text-sm text-slate-500">
                Copie a senha acima ou anote-a. Para segurança, recomenda-se alterar a senha no próximo login.
              </p>
            </div>

            <Button
              type="button"
              className="w-full rounded-full"
              onClick={() => navigate("/login")}
            >
              Fazer login
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F4F1EC] p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8">
        <button
          type="button"
          onClick={() => navigate("/login")}
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-indigo-100 text-indigo-600 mb-4">
            <Package className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Esqueci a senha
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Informe seu CPF e nome completo para recuperar o acesso
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleEnviar}>
          {erroGeral && (
            <p className="text-sm text-destructive text-center">{erroGeral}</p>
          )}
          <div className="space-y-4">
            {/* Campo CPF */}
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                type="text"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => {
                  setCpf(formatarCpf(e.target.value));
                  setErroCpf("");
                }}
                className={erroCpf ? "border-destructive" : ""}
              />
              {erroCpf && <p className="text-sm text-destructive">{erroCpf}</p>}
            </div>

            {/* Campo Nome */}
            <div className="space-y-2">
              <Label htmlFor="nomeCompleto">Nome completo</Label>
              <Input
                id="nomeCompleto"
                type="text"
                placeholder="Digite seu nome completo"
                value={nomeCompleto}
                onChange={(e) => {
                  setNomeCompleto(e.target.value);
                  setErroNome("");
                }}
                className={erroNome ? "border-destructive" : ""}
              />
              {erroNome && <p className="text-sm text-destructive">{erroNome}</p>}
            </div>

            <Button type="submit" className="w-full rounded-full" disabled={carregando}>
              {carregando ? "Buscando..." : "Mostrar senha"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EsqueciSenha;