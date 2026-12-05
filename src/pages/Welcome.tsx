import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Welcome = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F1EC] p-6">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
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