// ============================================================
// Entrega do arquivo de backup. No celular o WebView não baixa links blob:, então o
// arquivo é gravado no cache e aberto na folha de compartilhamento do sistema.
// ============================================================

import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/** false se a pessoa fechou a folha de compartilhamento sem escolher um destino. */
export async function entregarBackup(json: string): Promise<boolean> {
  const hoje = new Date();
  const data = [hoje.getFullYear(), hoje.getMonth() + 1, hoje.getDate()]
    .map((n) => String(n).padStart(2, '0')).join('-');
  const nome = `cofre-backup-${data}.json`;

  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: nome, data: json, directory: Directory.Cache, encoding: Encoding.UTF8,
    });
    try {
      await Share.share({ title: nome, files: [uri], dialogTitle: 'Salvar backup' });
      return true;
    } catch (e) {
      if (/cancel/i.test(String((e as Error)?.message))) return false;
      throw e;
    }
  }

  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
