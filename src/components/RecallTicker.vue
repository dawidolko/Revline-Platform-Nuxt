<!--
  The strip of the newest recalls under the hero, in recall red: make and model,
  the registry and the date, each linking to the official notice. It moves
  slowly, stops on hover and keyboard focus, has a pause button (WCAG 2.2.2),
  and is a row that scrolls by hand when the reader prefers reduced motion.
-->
<script setup lang="ts">
import type { Recall } from '#shared/types';
import {
  EU_RECALL_HOSTS as EU_HOSTS,
  SAFETY_GATE_FALLBACK as EU_FALLBACK,
  safeHref,
} from '#shared/safe-url';

defineProps<{ items: Recall[] }>();
const { t, locale } = useI18n();
const paused = ref(false);
</script>

<template>
  <section v-if="items.length" class="rticker" :aria-label="t('home.ticker.label')">
    <div class="wrap rticker-inner">
      <p class="rticker-title">
        <AppIcon name="triangle" :size="20" />
        {{ t('home.ticker.title') }}
      </p>
      <div class="rticker-viewport">
        <ul class="rticker-track" :class="{ 'is-paused': paused }">
          <li v-for="recall in items" :key="recall.id">
            <a
              rel="noopener noreferrer"
              :href="safeHref(recall.url, EU_FALLBACK, { hosts: EU_HOSTS })"
              >{{ recallTitle(recall) }}</a
            >
            <span class="rticker-meta"
              >{{ recall.source === 'eu' ? 'EU Safety Gate' : 'NHTSA' }},
              {{ formatShortDate(recall.date, locale) }}</span
            >
          </li>
          <li
            v-for="recall in items"
            :key="`c-${recall.id}`"
            class="rticker-copy"
            aria-hidden="true"
          >
            <a
              rel="noopener noreferrer"
              tabindex="-1"
              :href="safeHref(recall.url, EU_FALLBACK, { hosts: EU_HOSTS })"
              >{{ recallTitle(recall) }}</a
            >
            <span class="rticker-meta"
              >{{ recall.source === 'eu' ? 'EU Safety Gate' : 'NHTSA' }},
              {{ formatShortDate(recall.date, locale) }}</span
            >
          </li>
        </ul>
      </div>
      <button
        type="button"
        class="rticker-toggle"
        :aria-pressed="paused ? 'true' : 'false'"
        :aria-label="t('home.ticker.pause')"
        @click="paused = !paused"
      >
        <AppIcon :name="paused ? 'play' : 'pause'" :size="16" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.rticker {
  background: var(--recall-solid);
  color: #fff;
  --triangle-mark: var(--recall-solid);
}

.rticker-inner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 48px;
}

.rticker-title {
  flex: none;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font:
    800 0.95rem/1 var(--font-display),
    sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.rticker-viewport {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  contain: paint;
}

.rticker-track {
  display: flex;
  gap: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  width: max-content;
  animation: rticker 120s linear infinite;
}

.rticker-track li {
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
  white-space: nowrap;
  font-weight: 600;
}

.rticker-track a {
  color: #fff;
  text-decoration: none;
}

.rticker-track a:hover,
.rticker-track a:focus-visible {
  text-decoration: underline;
}

.rticker-track a:focus-visible,
.rticker-toggle:focus-visible {
  outline-color: #fff;
}

.rticker-meta {
  font-weight: 400;
  font-size: 0.88rem;
}

.rticker-viewport:hover .rticker-track,
.rticker-viewport:focus-within .rticker-track,
.rticker-track.is-paused {
  animation-play-state: paused;
}

.rticker-toggle {
  position: relative;
  z-index: 1;
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 2px solid #fff;
  border-radius: 3px;
  background: transparent;
  color: #fff;
  cursor: pointer;
}

@keyframes rticker {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rticker-track {
    animation: none;
  }
  .rticker-viewport {
    overflow-x: auto;
  }
  .rticker-copy,
  .rticker-toggle {
    display: none;
  }
}

@media (max-width: 599px) {
  .rticker-title {
    display: none;
  }
}
</style>
