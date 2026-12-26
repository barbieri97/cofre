<template>
  <figure class="grafico">
    <figcaption class="titulo">{{ titulo }}</figcaption>
    <ul v-if="series.length > 1" class="legenda">
      <li v-for="s in series" :key="s.nome">
        <span class="marca" :class="s.papel" />{{ s.nome }}
      </li>
    </ul>
    <div class="area" :style="{ height: `${altura}px` }">
      <Line v-if="tipo === 'linha'" :data="(dadosGrafico as any)" :options="(opcoes as any)" />
      <Bar v-else :data="(dadosGrafico as any)" :options="(opcoes as any)" />
    </div>
  </figure>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import {
  BarElement, CategoryScale, Chart, LinearScale, LineElement, PointElement, Tooltip,
} from 'chart.js';
import { Bar, Line } from 'vue-chartjs';
import { formatCurrency } from '../types';

Chart.register(BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip);

export interface SerieGrafico {
  nome: string;
  /** Centavos; null deixa um vazio no gráfico */
  valores: (number | null)[];
  papel: 'atual' | 'referencia';
}

const props = withDefaults(defineProps<{
  titulo: string;
  /** colunas = verticais; barras = horizontais, para nomes de categoria */
  tipo: 'linha' | 'colunas' | 'barras';
  rotulos: readonly string[];
  series: SerieGrafico[];
  /** Variação de despesa: subir pinta de "ruim", cair pinta de "bom" */
  corPorSinal?: boolean;
}>(), { corPorSinal: false });

// O canvas não herda variáveis CSS: relê os tokens quando o tema do sistema muda.
const esquema = window.matchMedia('(prefers-color-scheme: dark)');
const tema = ref(0);
const aoMudarTema = () => { tema.value += 1; };
esquema.addEventListener('change', aoMudarTema);
onBeforeUnmount(() => esquema.removeEventListener('change', aoMudarTema));

const cores = computed(() => {
  void tema.value;
  const estilo = getComputedStyle(document.documentElement);
  const ler = (nome: string) => estilo.getPropertyValue(`--cofre-${nome}`).trim();
  return {
    atual: ler('accent'), referencia: ler('reference'),
    bom: ler('good'), ruim: ler('bad'),
    texto: ler('text'), apagado: ler('text-muted'),
    linha: ler('border'), superficie: ler('surface'), fundo: ler('bg'),
  };
});

const altura = computed(() => (
  props.tipo === 'barras' ? props.rotulos.length * (props.series.length > 1 ? 40 : 30) + 32 : 220
));

const dadosGrafico = computed(() => {
  const c = cores.value;
  return {
    labels: [...props.rotulos],
    datasets: props.series.map((s) => {
      const cor = c[s.papel];
      const data = s.valores.map((v) => (v === null ? null : v / 100));
      if (props.tipo === 'linha') {
        return {
          label: s.nome, data, borderColor: cor, backgroundColor: cor,
          borderWidth: 2, tension: 0, spanGaps: true,
          pointRadius: s.papel === 'atual' ? 4 : 0, pointHoverRadius: 5,
          pointBorderColor: c.fundo, pointBorderWidth: s.papel === 'atual' ? 2 : 0,
          order: s.papel === 'atual' ? 0 : 1,
        };
      }
      return {
        label: s.nome, data,
        backgroundColor: props.corPorSinal ? data.map((v) => ((v ?? 0) > 0 ? c.ruim : c.bom)) : cor,
        borderRadius: 4, maxBarThickness: 16,
        // Contorno da cor do fundo: o respiro entre barras vizinhas.
        borderColor: c.fundo, borderWidth: 1, borderSkipped: 'start' as const,
      };
    }),
  };
});

function eixo(valor: number | string): string {
  const v = Number(valor);
  return Math.abs(v) >= 1000
    ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`
    : v.toLocaleString('pt-BR');
}

const opcoes = computed(() => {
  const c = cores.value;
  const horizontal = props.tipo === 'barras';
  const deValor = {
    border: { display: false },
    grid: { color: c.linha },
    ticks: { color: c.apagado, maxTicksLimit: 6, callback: eixo },
  };
  const deCategoria = {
    border: { display: false },
    grid: { display: false },
    ticks: { color: c.apagado, autoSkip: !horizontal, maxRotation: 0 },
  };
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: false,
    indexAxis: horizontal ? 'y' : 'x',
    interaction: { mode: 'index', axis: horizontal ? 'y' : 'x', intersect: false },
    scales: horizontal ? { x: deValor, y: deCategoria } : { x: deCategoria, y: deValor },
    plugins: {
      tooltip: {
        backgroundColor: c.superficie, titleColor: c.texto, bodyColor: c.texto,
        borderColor: c.linha, borderWidth: 1, padding: 10, boxPadding: 4,
        callbacks: {
          label: (item: any) => ` ${item.dataset.label}: ${formatCurrency(item.raw * 100)}`,
        },
      },
    },
  };
});
</script>

<style scoped>
.grafico { margin: 24px 0 0; }
.titulo { font-size: var(--cofre-fs-md); font-weight: 600; }
.legenda {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
  font-size: var(--cofre-fs-xs);
  color: var(--cofre-text-muted);
}
.marca {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 6px;
  border-radius: 3px;
}
.marca.atual { background: var(--cofre-accent); }
.marca.referencia { background: var(--cofre-reference); }
.area { position: relative; margin-top: 12px; }
</style>
