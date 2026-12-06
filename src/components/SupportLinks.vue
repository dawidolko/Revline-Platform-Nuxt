<!--
  The support choice: GitHub Sponsors and Buy Coffee as two equal, branded
  buttons. Both open in a new tab, which hidden text announces to screen
  readers. Side by side where there is room, stacked otherwise, and a label
  never wraps. On the asphalt footer the `onDark` variant uses its colours.
  Patronite joins only once PATRONITE_URL in src/config/site.ts is set.
-->
<script setup lang="ts">
import { COFFEE_URL, PATRONITE_URL, SPONSORS_URL } from '~/config/site';

defineProps<{ onDark?: boolean }>();
const { t } = useI18n();
</script>

<template>
  <ul class="support-links" :class="{ 'on-dark': onDark }">
    <li>
      <a
        class="choice"
        :href="SPONSORS_URL"
        target="_blank"
        rel="noopener noreferrer"
        data-support="sponsors"
      >
        <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" focusable="false">
          <path
            fill="currentColor"
            d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
          />
        </svg>
        <span>GitHub Sponsors</span>
        <svg
          class="heart"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            d="M7.66 14.92h-.01l-.02-.01A22 22 0 0 1 3.9 12.33C2.05 10.73 0 8.35 0 5.5 0 2.84 2.09 1 4.25 1 5.8 1 7.15 1.8 8 3.02 8.85 1.8 10.2 1 11.75 1 13.91 1 16 2.84 16 5.5c0 2.85-2.04 5.23-3.89 6.82a22 22 0 0 1-3.74 2.6l-.02.01a.75.75 0 0 1-.69 0Z"
          />
        </svg>
        <span class="sr-only">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </li>
    <li>
      <a
        class="choice"
        :href="COFFEE_URL"
        target="_blank"
        rel="noopener noreferrer"
        data-support="coffee"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <path
            d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm12 1.5h1.5a2.5 2.5 0 0 1 0 5H16M7.5 3.5v2.5M10.5 3.5v2.5M13.5 3.5v2.5"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>Buy Coffee</span>
        <span class="sr-only">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </li>
    <li v-if="PATRONITE_URL">
      <a class="choice" :href="PATRONITE_URL" target="_blank" rel="noopener noreferrer">
        <span>Patronite</span>
        <span class="sr-only">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </li>
  </ul>
</template>

<style scoped>
.support-links {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12.5rem), 1fr));
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.choice {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  min-height: var(--control-h);
  padding: 0.5rem 0.9rem;
  border: 2px solid var(--ink);
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--ink);
  font:
    700 0.98rem/1.2 var(--font-text),
    sans-serif;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background-color 0.15s,
    color 0.15s,
    border-color 0.15s;
}

.choice svg {
  flex: none;
}

.choice:hover {
  background: var(--ink);
  color: var(--bg);
}

.heart {
  color: var(--recall);
}

.choice:hover .heart {
  color: inherit;
}

.on-dark .choice {
  border-color: var(--on-asphalt-soft);
  color: var(--on-asphalt);
}

.on-dark .choice:hover {
  border-color: var(--signal);
  background: transparent;
  color: var(--signal);
}

.on-dark .heart {
  color: #ff8a8f;
}
</style>
