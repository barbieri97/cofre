<template>
  <EstadoVazio
    :icone="calendarOutline"
    titulo="Nenhum orçamento ainda"
    texto="Crie o primeiro ano para definir as categorias e o valor previsto de cada uma."
  >
    <ion-button class="btn-criar-primeiro-ano" @click="novoAnoAberto = true">Criar ano</ion-button>
    <ion-button fill="clear" router-link="/tabs/ajustes">Restaurar backup</ion-button>
  </EstadoVazio>
</template>

<script setup lang="ts">
import { IonButton } from '@ionic/vue';
import { calendarOutline } from 'ionicons/icons';
import EstadoVazio from './EstadoVazio.vue';
import { useOrcamento } from '../composables/useOrcamento';

const { novoAnoAberto } = useOrcamento();
</script>
