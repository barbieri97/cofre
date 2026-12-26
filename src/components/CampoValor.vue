<template>
  <input
    v-model="texto"
    class="campo-valor"
    :class="{ invalido }"
    type="text"
    inputmode="decimal"
    autocomplete="off"
    enterkeyhint="next"
    :aria-label="rotulo"
    :aria-invalid="invalido"
    placeholder="–"
    @input="aoDigitar"
    @focus="aoFocar"
    @blur="aoSair"
    @keydown.enter="irAoProximo"
  >
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { centavosParaTexto, textoParaCentavos } from '../types';

/** Campo de valor em centavos. Emite a cada tecla válida; formata ao sair. */
const props = defineProps<{ modelValue: number | null; rotulo: string }>();
const emit = defineEmits<{ (e: 'update:modelValue', valor: number | null): void }>();

const texto = ref(centavosParaTexto(props.modelValue));
const invalido = ref(false);
let focado = false;

watch(() => props.modelValue, (v) => {
  if (!focado) texto.value = centavosParaTexto(v);
});

function aoDigitar() {
  const valor = textoParaCentavos(texto.value);
  invalido.value = valor === undefined;
  if (valor !== undefined && valor !== props.modelValue) emit('update:modelValue', valor);
}

function aoFocar(e: FocusEvent) {
  focado = true;
  (e.target as HTMLInputElement).select();
}

function aoSair() {
  focado = false;
  invalido.value = false;
  // Texto inválido volta ao último valor aceito.
  texto.value = centavosParaTexto(props.modelValue);
}

function irAoProximo(e: KeyboardEvent) {
  const atual = e.target as HTMLInputElement;
  const campos = Array.from(
    atual.closest('ion-content')?.querySelectorAll<HTMLInputElement>('.campo-valor') ?? [],
  );
  const proximo = campos[campos.indexOf(atual) + 1];
  if (proximo) proximo.focus();
  else atual.blur();
}
</script>

<style scoped>
.campo-valor {
  width: 128px;
  height: 44px;
  padding: 0 12px;
  flex-shrink: 0;
  border: 1px solid transparent;
  border-radius: var(--cofre-radius-sm);
  background: var(--cofre-fill);
  color: var(--cofre-text);
  font: inherit;
  font-variant-numeric: tabular-nums;
  text-align: right;
  outline: none;
}
.campo-valor::placeholder { color: var(--cofre-text-muted); }
.campo-valor:focus { border-color: var(--cofre-accent); background: var(--cofre-surface); }
.campo-valor.invalido { border-color: var(--cofre-bad); }
</style>
