import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { formatarCpf, validarCpf } from "@/lib/format";
import {
  getRateLimitRemainingMs,
  recordAttempt,
  formatWaitTime,
  RATE_LIMITS,
} from "@/lib/rate-limit";

const EsqueciSenha = () => {
  const navigate = useNavigate();
  const [cpf, setCpf] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [erroCpf, setErroCpf] = useState("");
  const [erroNome, setErroNome] = useState("");
  const [erroGeral, setErroGeral] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [usuarioEncontrado, setUsuarioEncontrado] = useState<{ nome_completo: string } | null>(null);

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
      // Buscar usuário no banco pelo CPF
      let usuario: { nome_completo: string } | null = null;
      const { data: usuarioData, error } = await supabase
        .from("cadastros")
        .select("nome_completo")
        .eq("cpf", digitosCpf)
        .maybeSingle();

      if (error) {
        recordAttempt(rlKey, RATE_LIMITS.passwordReset);
        setErroGeral("Erro ao buscar usuário. Tente novamente.");
        return;
      }

      if (!usuarioData) {
        recordAttempt(rlKey, RATE_LIMITS.passwordReset);
        setErroGeral("Nenhum usuário encontrado com este CPF e nome.");
        return;
      }

      // Verificar se o nome cadastrado corresponde ao informado
      if (usuarioData.nome_completo.toLowerCase() !== nomeTrim.toLowerCase()) {
        setErroGeral("Nenhum usuário encontrado com este CPF e nome.");
        return;
      }

      setUsuarioEncontrado(usuarioData);

      // Usa o nome completo do banco como email para reset de senha
      const emailParaAuth = usuarioData.nome_completo;

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(emailParaAuth, {
        redirectTo: `${window.location.origin}/reset-senha`,
      });

      if (resetError) {
        recordAttempt(rlKey, RATE_LIMITS.passwordReset);
        setErroGeral(resetError.message || "Erro ao enviar email de recuperação.");
        return;
      }

      setEnviado(true);
    } catch (err: any) {
      setErroGeral(err?.message || "Erro inesperado. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  };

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
            {enviado ? <Mail className="w-7 h-7" /> : <Package className="w-7 h-7" />}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {enviado ? "Email enviado" : "Esqueci a senha"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {enviado
              ? "Verifique sua caixa de entrada e siga as instruções"
              : "Informe seu CPF e nome completo para receber o link de recuperação"}
          </p>
        </div>

        {!enviado ? (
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
                {carregando ? "Enviando..." : "Enviar link de recuperação"}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 text-center">
              Se este CPF e nome estiverem cadastrados, você receberá um link para redefinir sua senha.
            </p>
            <Button
              type="button"
              className="w-full rounded-full"
              onClick={() => navigate("/login")}
            >
              Voltar ao login
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EsqueciSenha;