<!--
  One licensed photograph from public/img/ as a <picture>: AVIF and WebP at
  480, 960 and 1600 px with a JPEG fallback, explicit width and height so the
  layout does not shift while it loads, lazy loading unless `priority` is set
  (then it loads at once with high fetch priority). An empty `alt` marks a
  purely decorative photo.
-->
<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string;
    alt?: string;
    sizes?: string;
    priority?: boolean;
    position?: string;
  }>(),
  { alt: '', sizes: '100vw', position: '50% 50%' },
);

const WIDTHS = [480, 720, 960, 1600];
const set = (name: string, format: string) =>
  WIDTHS.map((width) => `/img/${name}-${width}.${format} ${width}w`).join(', ');
</script>

<template>
  <picture class="photo">
    <source type="image/avif" :srcset="set(name, 'avif')" :sizes="sizes" />
    <source type="image/webp" :srcset="set(name, 'webp')" :sizes="sizes" />
    <img
      :src="`/img/${name}.jpg`"
      :alt="alt"
      width="1600"
      height="1067"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
      :style="{ objectPosition: position }"
    />
  </picture>
</template>

<style scoped>
.photo,
.photo img {
  display: block;
  width: 100%;
  height: 100%;
}

.photo img {
  object-fit: cover;
}
</style>
