import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export interface UpdateInfo {
  version: string;
  forceUpdate: boolean;
  message: string;
  downloadUrl: string;
}

export class UpdateService {
  private static instance: UpdateService;
  private downloadProgress = 0;
  private downloadStatus: 'idle' | 'downloading' | 'completed' | 'error' = 'idle';
  private listeners: Set<(progress: number, status: string) => void> = new Set();

  static getInstance(): UpdateService {
    if (!UpdateService.instance) {
      UpdateService.instance = new UpdateService();
    }
    return UpdateService.instance;
  }

  subscribe(listener: (progress: number, status: string) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener(this.downloadProgress, this.downloadStatus));
  }

  async checkForUpdate(currentVersion: string): Promise<UpdateInfo | null> {
    // Esta função será chamada pelo hook useAtualizacoes
    // O hook já faz a verificação no Supabase
    return null;
  }

  async downloadAndInstall(updateInfo: UpdateInfo): Promise<boolean> {
    if (Capacitor.getPlatform() !== 'android') {
      // No web, apenas abre o link
      window.open(updateInfo.downloadUrl, '_blank');
      return true;
    }

    this.downloadStatus = 'downloading';
    this.downloadProgress = 0;
    this.notify();

    try {
      // Baixar o APK
      const response = await fetch(updateInfo.downloadUrl);
      if (!response.ok) throw new Error('Falha no download');

      const contentLength = response.headers.get('content-length');
      const total = contentLength ? parseInt(contentLength, 10) : 0;
      let loaded = 0;

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Não foi possível ler o stream');

      const chunks: Uint8Array[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        chunks.push(value);
        loaded += value.length;

        if (total > 0) {
          this.downloadProgress = Math.round((loaded / total) * 100);
          this.notify();
        }
      }

      // Combinar chunks
      const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
      const apkData = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of chunks) {
        apkData.set(chunk, offset);
        offset += chunk.length;
      }

      this.downloadProgress = 100;
      this.downloadStatus = 'completed';
      this.notify();

      // Salvar APK no armazenamento
      const fileName = `appoio-${updateInfo.version}.apk`;
      await Filesystem.writeFile({
        path: fileName,
        data: btoa(String.fromCharCode(...apkData)),
        directory: Directory.Documents,
        encoding: Encoding.UTF8,
      });

      // Compartilhar/instalar APK
      const fileUri = await Filesystem.getUri({
        path: fileName,
        directory: Directory.Documents,
      });

      await Share.share({
        title: 'Appoio - Nova versão',
        text: `Versão ${updateInfo.version} disponível`,
        url: fileUri.uri,
        dialogTitle: 'Instalar atualização',
      });

      return true;
    } catch (error) {
      console.error('Erro ao baixar/instalar atualização:', error);
      this.downloadStatus = 'error';
      this.notify();
      return false;
    }
  }

  getProgress() {
    return this.downloadProgress;
  }

  getStatus() {
    return this.downloadStatus;
  }

  reset() {
    this.downloadProgress = 0;
    this.downloadStatus = 'idle';
    this.notify();
  }
}

export const updateService = UpdateService.getInstance();