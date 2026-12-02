<!--
  The ticker of the freshest headlines across the top of every page, on a
  signal-yellow strip. It moves slowly, stops on hover and on keyboard focus,
  has a pause button (WCAG 2.2.2), and does not move at all when the reader
  prefers reduced motion; then it is a row that scrolls sideways by hand.
-->
<script setup lang="ts">
import { safeHref } from '#shared/safe-url';
const { t, locale } = useI18n();
const { data } = await useFetch('/api/ticker', { key: 'ticker' });
const paused = ref(false);
const items = computed(() => (locale.value === 'en' ? data.value?.en : data.value?.pl) ?? []);
</script>

<template>
  <section v-if="items.length" class="ticker" :aria-label="t('ticker.label')">
    <div class="ticker-inner wrap">
      <p class="ticker-title display">{{ t('ticker.title') }}</p>
      <div class="ticker-viewport">
        <ul class="ticker-track" :class="{ 'is-paused': paused }">
          <li v-for="item in items" :key="item.id">
            <a
              rel="noopener noreferrer"
              :href="safeHref(item.url, '#', { allowHttp: true })"
              :lang="item.lang !== locale ? item.lang : undefined"
              >{{ item.title }}</a
            >
            <span class="ticker-source">{{ feedName(item.source) }}</span>
            <span v-if="item.lang !== locale" class="ticker-lang"
              >EN<span class="sr-only">, {{ t('lang.en') }}</span></span
            >
          </li>
          <li v-for="item in items" :key="`copy-${item.id}`" class="ticker-copy" aria-hidden="true">
            <a
              rel="noopener noreferrer"
              :href="safeHref(item.url, '#', { allowHttp: true })"
              tabindex="-1"
              >{{ item.title }}</a
            >
            <span class="ticker-source">{{ feedName(item.source) }}</span>
          </li>
        </ul>
      </div>
      <button
        type="button"
        class="ticker-toggle"
        :aria-pressed="paused ? 'true' : 'false'"
        :aria-label="t('ticker.pause')"
        @click="paused = !paused"
      >
        <AppIcon :name="paused ? 'play' : 'pause'" :size="16" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.ticker {
  background: var(--signal);
  color: var(--signal-ink);
}

.ticker-inner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 44px;
}

.ticker-title {
  flex: none;
  font-size: 1.05rem;
}

.ticker-viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  contain: paint;
  mask-image: linear-gradient(90deg, transparent, #000 2%, #000 96%, transparent);
}

.ticker-track {
  display: flex;
  gap: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  width: max-content;
  animation: ticker 140s linear infinite;
}

.ticker-track li {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  white-space: nowrap;
  font-weight: 600;
}

.ticker-track a {
  color: var(--signal-ink);
  text-decoration: none;
}

.ticker-track a:hover,
.ticker-track a:focus-visible {
  text-decoration: underline;
}

.ticker-track a:focus-visible {
  outline-color: var(--signal-ink);
}

.ticker-lang {
  padding: 0 0.3rem;
  border: 1px solid currentColor;
  border-radius: 3px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.ticker-source {
  font-weight: 400;
  font-size: 0.88rem;
}

.ticker-viewport:hover .ticker-track,
.ticker-viewport:focus-within .ticker-track,
.ticker-track.is-paused {
  animation-play-state: paused;
}

.ticker-toggle {
  position: relative;
  z-index: 2;
  flex: none;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 2px solid var(--signal-ink);
  border-radius: 3px;
  background: transparent;
  color: var(--signal-ink);
  cursor: pointer;
}

.ticker-toggle:focus-visible {
  outline-color: var(--signal-ink);
}

@keyframes ticker {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ticker-track {
    animation: none;
  }
  .ticker-viewport {
    overflow-x: auto;
    mask-image: none;
  }
  .ticker-copy,
  .ticker-toggle {
    display: none;
  }
}

@media (max-width: 599px) {
  .ticker-title {
    display: none;
  }
}
</style>
