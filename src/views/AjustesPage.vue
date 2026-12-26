<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start"><ion-back-button default-href="/tabs/orcamento" text="" /></ion-buttons>
        <ion-title>Ajustes</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="pagina">
        <section>
          <h2 class="secao-titulo">Alerta de despesa</h2>
          <p class="nota">Uma despesa entra em “Atenção” quando chega a este percentual do limite.</p>
          <div class="linha-campo">
            <ion-button id="btn-alerta-menos" fill="clear" :disabled="alertaPct <= 5" aria-label="Diminuir" @click="mudarAlerta(-5)">
              <ion-icon slot="icon-only" :icon="remove" aria-hidden="true" />
            </ion-button>
            <strong id="alerta-valor">{{ alertaPct }}%</strong>
            <ion-button id="btn-alerta-mais" fill="clear" :disabled="alertaPct >= 100" aria-label="Aumentar" @click="mudarAlerta(5)">
              <ion-icon slot="icon-only" :icon="add" aria-hidden="true" />
            </ion-button>
          </div>
        </section>

        <section class="secao">
          <h2 class="secao-titulo">Backup</h2>
          <p class="nota">Os dados ficam só neste aparelho. Guarde uma cópia em outro lugar de vez em quando.</p>
          <div class="botoes">
            <ion-button id="btn-exportar" fill="outline" @click="exportar">Exportar</ion-button>
            <ion-button id="btn-restaurar" fill="outline" @click="arquivo?.click()">Restaurar</ion-button>
          </div>
          <input id="input-backup" ref="arquivo" type="file" accept=".json,application/json" hidden @change="escolherArquivo">
        </section>

        <section v-if="anos.length" class="secao">
          <h2 class="secao-titulo">Anos</h2>
          <ul class="lista">
            <li v-for="a in [...anos].reverse()" :key="a" class="linha-campo">
              <span>{{ a }}</span>
              <ion-button :id="`btn-excluir-${a}`" fill="clear" color="danger" size="small" @click="confirmarExclusao(a)">Excluir</ion-button>
            </li>
          </ul>
          <ion-button id="btn-apagar-tudo" class="apagar" fill="outline" color="danger" @click="confirmarApagarTudo">Apagar todos os dados</ion-button>
        </section>

        <p class="nota secao">Cofre {{ VERSAO }}</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonIcon, IonPage, IonTitle,
  IonToolbar, alertController, toastController,
} from '@ionic/vue';
import { add, remove } from 'ionicons/icons';
import { useOrcamento } from '../composables/useOrcamento';
import { entregarBackup } from '../services/backupService';
import { gerarBackup, lerBackup } from '../services/storageService';

const VERSAO = __APP_VERSION__;
const { dados, anos, definirAlerta, excluirAno, apagarTudo, substituirDados } = useOrcamento();
const arquivo = ref<HTMLInputElement | null>(null);

const alertaPct = computed(() => Math.round(dados.value.alerta * 100));
function mudarAlerta(delta: number) {
  definirAlerta(Math.min(100, Math.max(5, alertaPct.value + delta)) / 100);
}

async function avisar(message: string, color?: string) {
  const toast = await toastController.create({ message, color, duration: 3000, position: 'top' });
  await toast.present();
}

async function confirmar(header: string, message: string, botao: string, acao: () => void) {
  const alerta = await alertController.create({
    header,
    message,
    buttons: [
      { text: 'Cancelar', role: 'cancel' },
      { text: botao, role: 'destructive', handler: acao },
    ],
  });
  await alerta.present();
}

async function exportar() {
  try {
    if (await entregarBackup(gerarBackup(dados.value))) await avisar('Backup exportado.');
  } catch {
    await avisar('Não foi possível exportar o backup.', 'danger');
  }
}

async function escolherArquivo(e: Event) {
  const campo = e.target as HTMLInputElement;
  const escolhido = campo.files?.[0];
  campo.value = '';
  if (!escolhido) return;
  try {
    const novos = lerBackup(await escolhido.text());
    const restaurar = () => {
      substituirDados(novos);
      avisar('Backup restaurado.');
    };
    if (!anos.value.length) restaurar();
    else {
      await confirmar(
        'Restaurar backup?',
        `Os dados atuais serão substituídos pelos do arquivo (${novos.anos.map((o) => o.ano).join(', ') || 'nenhum ano'}).`,
        'Restaurar', restaurar,
      );
    }
  } catch (erro) {
    await avisar((erro as Error).message, 'danger');
  }
}

function confirmarExclusao(a: number) {
  confirmar(`Excluir ${a}?`, `O planejamento e os lançamentos de ${a} serão apagados.`, 'Excluir', () => excluirAno(a));
}

function confirmarApagarTudo() {
  confirmar(
    'Apagar todos os dados?',
    'Todos os anos, categorias e lançamentos serão apagados. Sem um backup, não há como recuperar.',
    'Apagar', apagarTudo,
  );
}
</script>

<style scoped>
.botoes { display: flex; gap: 12px; margin-top: 12px; }
.botoes ion-button { margin-left: 0; }
.apagar { margin: 16px 0 0; }
</style>
