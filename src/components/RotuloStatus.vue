<template>
  <span v-if="status !== 'vazio'" :class="TOM[status]">{{ ROTULO_STATUS[status] }}</span>
</template>

<script setup lang="ts">
import { ROTULO_STATUS, type Status } from '../domain/orcamento';

defineProps<{ status: Status }>();

const TOM: Record<Status, string> = {
  vazio: 'neutro',
  andamento: 'neutro',
  meta: 'bom',
  'sem-limite': 'aviso',
  ok: 'bom',
  atencao: 'aviso',
  limite: 'aviso',
  estourou: 'ruim',
};
</script>
