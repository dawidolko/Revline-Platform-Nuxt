<!--
  The "next steps" strip that ends every inner page: three related pages as
  one route list, each with its mark, a one-line reason and an arrow, before
  the footer.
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
const ICONS: Record<string, 'triangle' | 'news' | 'garage' | 'calendar' | 'tag' | 'database'> = {
  recalls: 'triangle',
  news: 'news',
  garage: 'garage',
  calendar: 'calendar',
  makes: 'tag',
  sources: 'database',
};
const keys = computed(() => RELATED[props.current] ?? RELATED.news ?? []);
</script>

<template>
  <section class="next" aria-labelledby="next-title">
    <h2 id="next-title" class="next-title">{{ t('next.title') }}</h2>
    <ul class="next-list">
      <li v-for="key in keys" :key="key">
        <NuxtLink :to="localePath(key)" class="next-link" :class="`next-${key}`">
          <span class="next-icon" aria-hidden="true"
            ><AppIcon :name="ICONS[key] ?? 'news'" :size="22"
          /></span>
          <span class="next-text">
            <span class="next-name">{{ t(`nav.${key}`) }}</span>
            <span class="next-why">{{ t(`next.${key}`) }}</span>
          </span>
          <span class="next-arrow" aria-hidden="true"><AppIcon name="arrow" :size="20" /></span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.next {
  display: grid;
  gap: 1rem;
  padding-top: 1.5rem;
}

.next-title {
  font-size: 1.5rem;
}

.next-list {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
  background: var(--surface);
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

@media (min-width: 900px) {
  .next-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .next-list li + li {
    border-left: 1px solid var(--line-soft);
  }
}

@media (max-width: 899px) {
  .next-list li + li {
    border-top: 1px solid var(--line-soft);
  }
}

.next-link {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.9rem;
  height: 100%;
  padding: 1.1rem 1.2rem;
  color: var(--ink);
  text-decoration: none;
  transition: background-color 150ms ease;
}

.next-link:hover {
  background: var(--surface-2);
}

.next-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--asphalt);
  color: var(--signal);
}

.next-recalls .next-icon {
  background: var(--recall-solid);
  color: #fff;
  --triangle-mark: var(--recall-solid);
}

.next-text {
  display: grid;
  gap: 0.15rem;
}

.next-name {
  font:
    800 1.08rem/1.2 var(--font-display),
    sans-serif;
}

.next-why {
  font-size: 0.92rem;
  line-height: 1.4;
  color: var(--ink-soft);
}

.next-arrow {
  display: grid;
  color: var(--ink-soft);
  transition: transform 150ms ease;
}

.next-link:hover .next-arrow {
  transform: translateX(3px);
  color: var(--ink);
}

@media (prefers-reduced-motion: reduce) {
  .next-link:hover .next-arrow {
    transform: none;
  }
}
</style>
