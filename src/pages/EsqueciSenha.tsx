import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Package, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { cpfParaEmail } from "@/lib/format";

const EsqueciSenha = () => {
  const navigate = useNavigate();
  const [cpf, setCpf] = useState("");
  const [nomeCompleto, setNomeCompleto] = useState("");
  const [erroCpf, setErroCpf] = useState("");
  const [erroNome, setErroNome] = useState("");
  const [emailEnviado, setEmailEnviado] = useState<{ nome: string } | null>(null);
  const [carregando, setCarregando] = useState(false);

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault();

    const digitosCpf = cpf.replace(/\D/g, "");
    if (!digitosCpf || digitosCpf.length !== 11) {
      setErroCpf("CPF inválido. Digite um CPF com 11 dígitos.");
      return;
    }
    setErroCpf("");

    const nomeTrim = nomeCompleto.trim();
    if (nomeTrim.length < 3) {
      setErroNome("Digite seu nome completo (nome e sobrenome).");
      return;
    }
    setErroNome("");

    setCarregando(true);

    try {
      const { data, error } = await supabase
        .from("cadastros")
        .select("*")
        .eq("cpf", digitosCpf)
        .single();

      if (error || !data) {
        setErroCpf("CPF não encontrado no sistema.");
        setCarregando(false);
        return;
      }

      if (data.nome_completo.toLowerCase() !== nomeTrim.toLowerCase()) {
        setErroNome("Nome não corresponde ao CPF informado.");
        setCarregando(false);
        return;
      }

      const email = cpfParaEmail(digitosCpf);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: new URL("/reset-senha", window.location.origin).href,
        }
      );

      if (resetError) {
        console.error("Erro ao resetar senha:", resetError);
        setErroCpf("Erro ao processar a solicitação.");
        setCarregando(false);
        return;
      }

      setEmailEnviado({ nome: data.nome_completo });
    } catch (err) {
      console.error("Erro ao recuperar senha:", err);
      setErroCpf("Erro ao processar a solicitação.");
    } finally {
      setCarregando(false);
    }
  };

  if (emailEnviado) {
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
              Email Enviado
            </h1>
          </div>

          <div className="bg-indigo-50 rounded-xl p-6 text-center">
            <p className="text-sm text-slate-500 mb-4">
              Usuário cadastrado: {emailEnviado.nome}
            </p>
            <p className="text-sm text-slate-500">
              Enviamos um email para redefinir sua senha. Verifique sua caixa de entrada.
            </p>
          </div>

          <Button
            type="button"
            className="w-full rounded-full mt-6"
            onClick={() => navigate("/login")}
          >
            Fazer login
          </Button>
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
          {erroCpf && <p className="text-sm text-destructive text-center">{erroCpf}</p>}
          {erroNome && <p className="text-sm text-destructive text-center">{erroNome}</p>}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                type="text"
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => {
                  setCpf(e.target.value.replace(/\D/g, ""));
                  setErroCpf("");
                }}
              />
            </div>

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
              />
            </div>

            <Button type="submit" className="w-full rounded-full" disabled={carregando}>
              {carregando ? "Enviando..." : "Enviar email de recuperação"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EsqueciSenha;
