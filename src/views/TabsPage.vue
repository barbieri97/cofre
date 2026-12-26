<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button v-for="a in ABAS" :key="a.id" :tab="a.id" :href="`/tabs/${a.id}`">
          <ion-icon :icon="a.icone" aria-hidden="true" />
          <ion-label>{{ a.nome }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
    <NovoAnoModal />
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonIcon, IonLabel, IonPage, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs,
} from '@ionic/vue';
import { createOutline, gitCompareOutline, listOutline, trendingUpOutline } from 'ionicons/icons';
import NovoAnoModal from '../components/NovoAnoModal.vue';

const ABAS = [
  { id: 'orcamento', nome: 'Orçamento', icone: listOutline },
  { id: 'lancar', nome: 'Lançar', icone: createOutline },
  { id: 'saldo', nome: 'Saldo', icone: trendingUpOutline },
  { id: 'comparar', nome: 'Comparar', icone: gitCompareOutline },
];
</script>
