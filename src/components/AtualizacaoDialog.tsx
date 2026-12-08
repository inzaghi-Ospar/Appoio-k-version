import { useEffect } from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';

interface AtualizacaoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  versao: string;
  forcarAtualizacao: boolean;
  mensagem: string;
  urlDownload: string;
}

export function AtualizacaoDialog({
  open,
  onOpenChange,
  versao,
  forcarAtualizacao,
  mensagem,
  urlDownload,
}: AtualizacaoDialogProps) {
  const handleDownload = () => {
    window.open(urlDownload, '_blank');
    if (!forcarAtualizacao) {
      onOpenChange(false);
    }
  };

  const handleCancel = () => {
    if (!forcarAtualizacao) {
      onOpenChange(false);
    }
  };

  // Se forçar atualização, não permite fechar pelo backdrop/ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && forcarAtualizacao) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    if (open && forcarAtualizacao) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, forcarAtualizacao]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-2 mb-2">
            <Download className="w-5 h-5 text-indigo-600" />
            <AlertDialogTitle className="text-lg">Nova versão disponível</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-sm">
            Versão {versao} está disponível. {mensagem}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col gap-2">
          <Button
            onClick={handleDownload}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Baixar atualização
          </Button>
          {!forcarAtualizacao && (
            <AlertDialogCancel
              onClick={handleCancel}
              className="w-full border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <X className="w-4 h-4 mr-2" />
              Agora não
            </AlertDialogCancel>
          )}
          {forcarAtualizacao && (
            <p className="text-xs text-center text-slate-500 mt-2">
              Esta atualização é obrigatória para continuar usando o app.
            </p>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}