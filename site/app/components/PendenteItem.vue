<template>
  <span class="pendente">[PENDENTE: <slot />]</span>
</template>

<style scoped>
.pendente {
  display: inline-block;
  padding: 2px 8px;
  border: 1px dashed var(--aviso);
  border-radius: 4px;
  color: var(--aviso);
}
</style>
