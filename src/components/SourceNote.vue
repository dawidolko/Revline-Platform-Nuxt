<!--
  The line every screen carries: where its data comes from and when it was
  last updated.
-->
<script setup lang="ts">
const props = withDefaults(
  defineProps<{ sources: string; updated?: string | null; maxAgeHours?: number }>(),
  { updated: null, maxAgeHours: 3 },
);
const { t, locale } = useI18n();
const stale = ref(false);

onMounted(() => {
  if (!props.updated) return;
  stale.value = Date.now() - Date.parse(props.updated) > props.maxAgeHours * 3600_000;
});
</script>

<template>
  <p class="source-note">
    {{ t('common.source') }}: {{ sources }}.
    <template v-if="updated">
      {{ t('common.updated') }}:
      <time :datetime="updated">{{ formatDateTime(updated, locale) }}</time>.
    </template>
    <strong v-if="stale" class="stale">{{ t('common.stale') }}</strong>
    <slot />
  </p>
</template>

<style scoped>
.stale {
  color: var(--recall);
}
</style>
