import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface VersaoApp {
  versao: string;
  forcar_atualizacao: boolean;
  mensagem: string;
  url_download: string;
}

export function useAtualizacoes(versaoAtual: string) {
  const [mostrarDialog, setMostrarDialog] = useState(false);
  const [versaoInfo, setVersaoInfo] = useState<VersaoApp | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const verificarVersao = async () => {
      try {
        const { data, error } = await supabase
          .from('configuracoes')
          .select('*')
          .eq('chave', 'versao_app')
          .maybeSingle();

        if (error) {
          console.error('Erro ao verificar versão:', error);
          setCarregando(false);
          return;
        }

        if (data) {
          const versaoRemota = data.versao as string;
          const forcarAtualizacao = data.forcar_atualizacao as boolean;
          const mensagem = data.mensagem as string;
          const urlDownload = data.url_download as string;

          setVersaoInfo({
            versao: versaoRemota,
            forcar_atualizacao: forcarAtualizacao,
            mensagem,
            url_download: urlDownload,
          });

          // Comparar versões (semver simples)
          if (compararVersoes(versaoRemota, versaoAtual) > 0) {
            setMostrarDialog(true);
          }
        }
      } catch (err) {
        console.error('Erro ao verificar atualizações:', err);
      } finally {
        setCarregando(false);
      }
    };

    verificarVersao();
  }, [versaoAtual]);

  return { mostrarDialog, setMostrarDialog, versaoInfo, carregando };
}

function compararVersoes(v1: string, v2: string): number {
  const partes1 = v1.split('.').map(Number);
  const partes2 = v2.split('.').map(Number);

  for (let i = 0; i < Math.max(partes1.length, partes2.length); i++) {
    const p1 = partes1[i] || 0;
    const p2 = partes2[i] || 0;
    if (p1 > p2) return 1;
    if (p1 < p2) return -1;
  }
  return 0;
}