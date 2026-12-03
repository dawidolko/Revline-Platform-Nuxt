<!--
  A figure set as an odometer: each digit in its own drum cell, separators
  bare. Values that are words (a make name, a dash for "not loaded") are shown
  as plain text. Screen readers get the value once, as written.
-->
<script setup lang="ts">
const props = defineProps<{ value: string | number }>();
const text = computed(() => String(props.value));
const numeric = computed(() => /^[\d\s.,/:%+−–-]+$/.test(text.value) && /\d/.test(text.value));
const cells = computed(() =>
  [...text.value].map((char) => ({
    char: /\s/.test(char) ? '\u2009' : char,
    digit: /\d/.test(char),
  })),
);
</script>

<template>
  <span v-if="numeric" class="odo-wrap">
    <span class="sr-only">{{ text }}</span>
    <span class="odo" aria-hidden="true">
      <span
        v-for="(cell, index) in cells"
        :key="index"
        class="odo-cell"
        :class="{ 'odo-sep': !cell.digit }"
        >{{ cell.char }}</span
      >
    </span>
  </span>
  <span v-else class="odo-text">{{ text }}</span>
</template>
