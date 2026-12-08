import { Download, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DownloadProgressoProps {
  progresso: number;
  status: 'baixando' | 'concluido' | 'erro';
  aoConcluir?: () => void;
}

export function DownloadProgresso({ progresso, status, aoConcluir }: DownloadProgressoProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-sm animate-slide-in">
      <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {status === 'baixando' && <Download className="w-5 h-5 text-indigo-600 animate-spin" />}
            {status === 'concluido' && <CheckCircle className="w-5 h-5 text-emerald-600" />}
            {status === 'erro' && <AlertCircle className="w-5 h-5 text-destructive" />}
            <span className="font-medium text-slate-900">
              {status === 'baixando' && 'Baixando atualização...'}
              {status === 'concluido' && 'Download concluído!'}
              {status === 'erro' && 'Erro no download'}
            </span>
          </div>
        </div>

        {status === 'baixando' && (
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${progresso}%` }}
            />
          </div>
        )}

        {status === 'concluido' && (
          <div className="text-center text-emerald-600 text-sm font-medium">
            Toque para instalar
          </div>
        )}

        {status === 'erro' && (
          <div className="text-center text-destructive text-sm">
            Falha ao baixar. Tente novamente.
          </div>
        )}
      </div>
    </div>
  );
}