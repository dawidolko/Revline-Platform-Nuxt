<!--
  A tiny line chart of a series of counts, drawn as an inline SVG polyline with
  a dot on the last point. Decorative: the number beside it carries the
  meaning, and `summary` gives screen readers the series in words.
-->
<script setup lang="ts">
const props = defineProps<{ values: number[]; summary: string }>();
const W = 120;
const H = 32;

const points = computed(() => {
  const max = Math.max(...props.values, 1);
  const step = W / Math.max(props.values.length - 1, 1);
  return props.values.map((value, index): [number, number] => [
    index * step,
    H - 3 - (value / max) * (H - 8),
  ]);
});
const line = computed(() =>
  points.value.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '),
);
const last = computed(() => points.value[points.value.length - 1] ?? [0, H]);
</script>

<template>
  <span class="spark">
    <svg :viewBox="`0 0 ${W + 6} ${H}`" aria-hidden="true" focusable="false">
      <polyline :points="line" fill="none" stroke="currentColor" stroke-width="2" />
      <circle :cx="last[0]" :cy="last[1]" r="3" fill="currentColor" />
    </svg>
    <span class="sr-only">{{ summary }}</span>
  </span>
</template>

<style scoped>
.spark {
  display: block;
  width: 100%;
  max-width: 9rem;
  height: 2rem;
  color: #f5c518;
}

.spark svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>
