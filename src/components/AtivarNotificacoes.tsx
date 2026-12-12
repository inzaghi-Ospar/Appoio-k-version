import { useEffect, useState } from "react";
import { Bell, BellRing, BellOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  isPushSupported,
  getPermissionStatus,
  isSubscribed,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/lib/push-notifications";

/**
 * Botão "Ativar notificações" para PWA.
 * - Se o navegador não suporta push: não renderiza nada
 * - Se já está inscrito: mostra opção de desativar
 * - Se negou permissão: mostra aviso para ativar nas configurações
 */
export function AtivarNotificacoes() {
  const [suportado, setSuportado] = useState(false);
  const [inscrito, setInscrito] = useState(false);
  const [permissao, setPermissao] = useState<string>("default");
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) return;
    setSuportado(true);
    setPermissao(getPermissionStatus());
    isSubscribed().then(setInscrito).catch(() => setInscrito(false));
  }, []);

  if (!suportado) return null;

  const handleAtivar = async () => {
    setCarregando(true);
    try {
      const ok = await subscribeToPush();
      setInscrito(ok);
      setPermissao(getPermissionStatus());
    } finally {
      setCarregando(false);
    }
  };

  const handleDesativar = async () => {
    setCarregando(true);
    try {
      const ok = await unsubscribeFromPush();
      if (ok) setInscrito(false);
    } finally {
      setCarregando(false);
    }
  };

  if (permissao === "denied") {
    return (
      <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-100 rounded-lg px-4 py-3">
        <BellOff className="w-4 h-4 shrink-0" />
        <span>
          Notificações bloqueadas. Ative nas configurações do navegador para receber avisos.
        </span>
      </div>
    );
  }

  if (inscrito) {
    return (
      <div className="flex items-center justify-between gap-2 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
        <span className="flex items-center gap-2 text-sm text-green-700">
          <BellRing className="w-4 h-4" />
          Notificações ativadas
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleDesativar}
          disabled={carregando}
          className="text-green-700 hover:text-green-800 hover:bg-green-100"
        >
          {carregando ? <Loader2 className="w-4 h-4 animate-spin" /> : "Desativar"}
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full rounded-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
      onClick={handleAtivar}
      disabled={carregando}
    >
      {carregando ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      ) : (
        <Bell className="w-4 h-4 mr-2" />
      )}
      {carregando ? "Ativando..." : "Ativar notificações"}
    </Button>
  );
}
