<!--
  The "next steps" strip that ends every inner page: three related pages with a
  one-line reason each, before the footer.
-->
<script setup lang="ts">
const props = defineProps<{ current: string }>();
const { t } = useI18n();
const localePath = useLocalePath();

const RELATED: Record<string, string[]> = {
  news: ['recalls', 'makes', 'garage'],
  recalls: ['garage', 'news', 'makes'],
  garage: ['recalls', 'news', 'calendar'],
  calendar: ['news', 'makes', 'recalls'],
  makes: ['news', 'recalls', 'garage'],
  make: ['makes', 'news', 'recalls'],
  sources: ['news', 'recalls', 'garage'],
};
const keys = computed(() => RELATED[props.current] ?? RELATED.news ?? []);
</script>

<template>
  <section class="next" aria-labelledby="next-title">
    <h2 id="next-title">{{ t('next.title') }}</h2>
    <ul class="next-list">
      <li v-for="key in keys" :key="key" v-reveal>
        <NuxtLink :to="localePath(key)" class="card next-card">
          <span class="next-name">{{ t(`nav.${key}`) }}</span>
          <span class="muted">{{ t(`next.${key}`) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.next {
  display: grid;
  gap: 1rem;
  padding-top: 2rem;
  border-top: 6px solid var(--ink);
}

.next-list {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 820px) {
  .next-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.next-card {
  display: grid;
  gap: 0.35rem;
  height: 100%;
  padding: 1.25rem;
  text-decoration: none;
  transition:
    transform 150ms ease,
    box-shadow 150ms ease;
}

.next-card:hover,
.next-card:focus-visible {
  transform: translateY(-2px);
  box-shadow: 0 4px 0 var(--signal);
}

.next-name {
  font:
    800 1.25rem/1.1 'Sora',
    sans-serif;
}
</style>
