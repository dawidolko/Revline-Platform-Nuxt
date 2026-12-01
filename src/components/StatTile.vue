<!--
  One live figure of the hero: a label, the number in the display face, a short
  note, and either a sparkline of the recent trend or a gauge, always with the
  time of the snapshot it comes from. Dark in both themes because it sits on
  the hero photograph.
-->
<script setup lang="ts">
const props = defineProps<{
  label: string;
  value: string;
  note: string;
  asOf: string;
  asOfLabel: string;
  series?: number[];
  seriesSummary?: string;
  ratio?: number;
  slug?: string;
}>();
const shown = ref(props.value);

onMounted(() => {
  const target = Number(props.value);
  if (!Number.isInteger(target) || target < 2) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const started = performance.now();
  const step = (now: number) => {
    const progress = Math.min((now - started) / 700, 1);
    shown.value = String(Math.round(target * (1 - (1 - progress) ** 3)));
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});
</script>

<template>
  <li class="tile">
    <p class="tile-label">{{ label }}</p>
    <p class="tile-value">
      <MakeLogo v-if="slug" :slug="slug" :size="26" class="tile-logo" />
      <span>{{ shown }}</span>
    </p>
    <p class="tile-note">{{ note }}</p>
    <Sparkline v-if="series" :values="series" :summary="seriesSummary ?? ''" />
    <span v-else-if="ratio !== undefined" class="gauge" aria-hidden="true"
      ><span class="gauge-fill" :style="{ width: `${Math.round(ratio * 100)}%` }"
    /></span>
    <p class="tile-time">
      <time :datetime="asOf">{{ asOfLabel }}</time>
    </p>
  </li>
</template>

<style scoped>
.tile {
  display: grid;
  gap: 0.35rem;
  align-content: start;
  padding: 0.9rem 1rem;
  border-top: 3px solid #f5c518;
  border-radius: 4px;
  background: rgb(18 20 23 / 0.9);
  color: #fff;
  list-style: none;
}

.tile-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #d3d8dd;
}

.tile-value {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font:
    800 clamp(1.7rem, 4vw, 2.3rem) / 1.05 'Sora',
    sans-serif;
  letter-spacing: -0.02em;
}

.tile-logo {
  color: #fff;
}

.tile-note,
.tile-time {
  font-size: 0.82rem;
  color: #c4cad1;
}

.gauge {
  display: block;
  height: 0.5rem;
  border-radius: 2px;
  background: #3a4048;
}

.gauge-fill {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: #f5c518;
}
</style>
