<!--
  Inline SVG icons drawn for Revline, one 24 px grid and 2 px stroke: the
  recall warning triangle, the theme sun and moon, pause and play for the
  ticker, the menu bars, the garage, the road of the wordmark, an arrow, and
  the news, calendar, make tag and data marks of the next-steps strip.
  Icons are decorative (aria-hidden); the control around them carries the name.
-->
<script setup lang="ts">
defineProps<{
  name:
    | 'triangle'
    | 'sun'
    | 'moon'
    | 'pause'
    | 'play'
    | 'menu'
    | 'close'
    | 'garage'
    | 'road'
    | 'arrow'
    | 'news'
    | 'calendar'
    | 'tag'
    | 'database';
  size?: number;
}>();
</script>

<template>
  <svg
    :width="size ?? 20"
    :height="size ?? 20"
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <template v-if="name === 'triangle'">
      <path d="M12 3 2.5 20h19L12 3Z" fill="currentColor" stroke="none" />
      <path d="M12 9.5v5" stroke="var(--triangle-mark, #fff)" stroke-width="2.4" />
      <circle cx="12" cy="17.3" r="1.25" fill="var(--triangle-mark, #fff)" stroke="none" />
    </template>
    <template v-else-if="name === 'sun'">
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
      />
    </template>
    <template v-else-if="name === 'moon'">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
    </template>
    <template v-else-if="name === 'pause'">
      <path d="M8 5v14M16 5v14" stroke-width="3" />
    </template>
    <template v-else-if="name === 'play'">
      <path d="M7 4.5v15l12-7.5-12-7.5Z" fill="currentColor" />
    </template>
    <template v-else-if="name === 'menu'">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </template>
    <template v-else-if="name === 'road'">
      <path d="M8 3 3.5 21M16 3l4.5 18" />
      <path d="M12 4v3M12 10.5v3M12 17v3.5" stroke-width="2.4" />
    </template>
    <template v-else-if="name === 'arrow'">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </template>
    <template v-else-if="name === 'news'">
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2V5Z" />
      <path d="M17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5M8 16h3" />
    </template>
    <template v-else-if="name === 'calendar'">
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </template>
    <template v-else-if="name === 'tag'">
      <path d="M3 12V4h8l10 10-8 8L3 12Z" />
      <circle cx="7.5" cy="8.5" r="1.4" />
    </template>
    <template v-else-if="name === 'database'">
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path
        d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"
      />
    </template>
    <template v-else-if="name === 'close'">
      <path d="M5 5l14 14M19 5 5 19" />
    </template>
    <template v-else>
      <path d="M3 10.5 12 4l9 6.5V20H3v-9.5Z" />
      <path d="M7 20v-5h10v5M7 17.5h10" />
    </template>
  </svg>
</template>
