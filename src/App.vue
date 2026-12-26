<template>
  <ion-app>
    <ion-router-outlet />
    <ion-toast
      :is-open="erro !== ''"
      :message="erro"
      color="danger"
      position="top"
      :buttons="[{ text: 'OK', role: 'cancel' }]"
      @did-dismiss="erro = ''"
    />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet, IonToast } from '@ionic/vue';
import { useOrcamento } from './composables/useOrcamento';

const { erro } = useOrcamento();
</script>
