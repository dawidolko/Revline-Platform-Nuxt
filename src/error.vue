<!--
  The error page, used for 404.html on GitHub Pages: says what happened and
  offers the way back to the front page and to the recalls.
-->
<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{ error: NuxtError }>();
const { t } = useI18n();
const localePath = useLocalePath();
useSeo({ title: t('error.title'), description: t('error.text'), noindex: true });
const notFound = computed(() => props.error.statusCode === 404);
</script>

<template>
  <NuxtLayout>
    <section class="error">
      <p class="error-code display">{{ error.statusCode }}</p>
      <h1>{{ notFound ? t('error.title') : t('error.other') }}</h1>
      <p class="muted">{{ t('error.text') }}</p>
      <p class="error-links">
        <NuxtLink :to="localePath('index')" class="btn btn-signal">{{ t('error.home') }}</NuxtLink>
        <NuxtLink :to="localePath('recalls')" class="btn">{{ t('nav.recalls') }}</NuxtLink>
      </p>
    </section>
  </NuxtLayout>
</template>

<style scoped>
.error {
  display: grid;
  gap: 1rem;
  padding: 3rem 0;
  max-width: 40rem;
}

.error-code {
  font-size: 6rem;
  font-style: italic;
  color: var(--ink-soft);
}

.error-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}
</style>
