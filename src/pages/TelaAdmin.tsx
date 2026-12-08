import { useNavigate } from "react-router-dom";
import { AlertTriangle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const TelaAdmin = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#F4F1EC] p-4">
      <div className="w-full max-w-sm mx-auto">
        <div className="flex items-center justify-between mb-6 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sair
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6 mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Tela Admin
          </h1>
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Tentativas de acesso falhas
          </h2>
          <p className="text-sm text-slate-500 text-center py-8">
            Nenhuma tentativa de acesso registrada.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TelaAdmin;
