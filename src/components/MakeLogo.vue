<!--
  A make's logo from public/logos/<slug>.svg, painted in the text colour with a
  CSS mask so each file loads only where it is shown, used only to identify the
  make. Renders nothing for a make without a drawing. Decorative by default
  (the make's name is always written next to it); pass `label` where the logo
  stands alone. Brand names and logos belong to their owners; Revline is not
  affiliated with them.
-->
<script setup lang="ts">
import { LOGO_SLUGS } from '#shared/logos';

defineProps<{ slug?: string; size?: number; label?: string }>();
</script>

<template>
  <span
    v-if="slug && LOGO_SLUGS.has(slug)"
    class="make-logo"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    :style="{
      width: `${size ?? 20}px`,
      height: `${size ?? 20}px`,
      maskImage: `url(/logos/${slug}.svg)`,
      WebkitMaskImage: `url(/logos/${slug}.svg)`,
    }"
  />
</template>

<style scoped>
.make-logo {
  display: inline-block;
  flex: none;
  max-width: 100%;
  background-color: currentColor;
  mask-repeat: no-repeat;
  mask-position: center;
  mask-size: contain;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-position: center;
  -webkit-mask-size: contain;
}
</style>
