import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F1EC] p-6">
      <div className="mb-6">
        {/* Ícone/símbolo de debug */}
        <div className="inline-flex items-center rounded-full bg-indigo-100 text-indigo-600 px-3 py-1 mb-3">
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-4 16.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM12 6.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z"/>
          </svg>
          DEBUG
        </div>

        <h1 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
          Bem-vindo ao Appoio
        </h1>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <Button
          type="button"
          className="w-full rounded-full"
          onClick={() => navigate("/cadastro")}
        >
          Criar conta
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full rounded-full"
          onClick={() => navigate("/login")}
        >
          Já tenho conta
        </Button>
      </div>
    </div>
  );
};

export default Welcome;