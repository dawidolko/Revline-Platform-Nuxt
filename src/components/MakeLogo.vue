<!--
  A make's logo drawn from the sprite in public/logos/makes.svg, in the text
  colour, used only to identify the make. Renders nothing for a make without a
  symbol. Decorative by default (the make's name is always written next to it);
  pass `label` where the logo stands alone. Brand names and logos belong to
  their owners; Revline is not affiliated with them.
-->
<script setup lang="ts">
import { LOGO_SLUGS } from '#shared/logos';

defineProps<{ slug?: string; size?: number; label?: string }>();
</script>

<template>
  <svg
    v-if="slug && LOGO_SLUGS.has(slug)"
    class="make-logo"
    :width="size ?? 20"
    :height="size ?? 20"
    viewBox="0 0 24 24"
    :role="label ? 'img' : undefined"
    :aria-label="label"
    :aria-hidden="label ? undefined : 'true'"
    focusable="false"
    fill="currentColor"
  >
    <use :href="`/logos/makes.svg#${slug}`" />
  </svg>
</template>

<style scoped>
.make-logo {
  flex: none;
  max-width: 100%;
}
</style>
