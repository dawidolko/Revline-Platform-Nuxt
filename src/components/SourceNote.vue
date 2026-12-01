<!--
  The line every screen carries: where its data comes from and when it was
  last updated.
-->
<script setup lang="ts">
defineProps<{ sources: string; updated?: string | null }>();
const { t, locale } = useI18n();
</script>

<template>
  <p class="source-note">
    {{ t('common.source') }}: {{ sources }}.
    <template v-if="updated">
      {{ t('common.updated') }}:
      <time :datetime="updated">{{ formatDateTime(updated, locale) }}</time>.
    </template>
    <slot />
  </p>
</template>
