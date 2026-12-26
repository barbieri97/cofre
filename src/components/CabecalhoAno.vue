<template>
  <ion-header>
    <ion-toolbar>
      <ion-title>{{ titulo }}</ion-title>
      <ion-buttons slot="end">
        <ion-button v-if="anoSelecionado !== null" class="btn-ano" color="primary" @click="aberto = true">
          {{ anoSelecionado }}
          <ion-icon slot="end" :icon="chevronDown" aria-hidden="true" />
        </ion-button>
        <ion-button class="btn-ajustes" router-link="/tabs/ajustes" aria-label="Ajustes">
          <ion-icon slot="icon-only" :icon="settingsOutline" aria-hidden="true" />
        </ion-button>
      </ion-buttons>
    </ion-toolbar>
    <ion-action-sheet
      :is-open="aberto"
      header="Ano do orçamento"
      :buttons="opcoes"
      @did-dismiss="aberto = false"
    />
  </ion-header>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  IonActionSheet, IonButton, IonButtons, IonHeader, IonIcon, IonTitle, IonToolbar,
} from '@ionic/vue';
import { chevronDown, settingsOutline } from 'ionicons/icons';
import { useOrcamento } from '../composables/useOrcamento';

defineProps<{ titulo: string }>();

const { anos, anoSelecionado, novoAnoAberto } = useOrcamento();
const aberto = ref(false);

const opcoes = computed(() => [
  ...[...anos.value].reverse().map((a) => ({
    text: String(a),
    cssClass: a === anoSelecionado.value ? 'ano-atual' : undefined,
    handler: () => { anoSelecionado.value = a; },
  })),
  { text: 'Novo ano', handler: () => { novoAnoAberto.value = true; } },
  { text: 'Cancelar', role: 'cancel' },
]);
</script>
