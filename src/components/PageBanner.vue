<!--
  The photo banner that opens a page: a licensed photograph behind a dark
  scrim, a kicker line, the one h1, a lead sentence and room for actions or
  widgets in the default slot. The scrim keeps white text above 4.5:1 on any
  part of the photo, and the banner has a fixed minimum height so nothing moves
  while the picture loads.
-->
<script setup lang="ts">
defineProps<{
  photo: string;
  position?: string;
  kicker?: string;
  title: string;
  lede?: string;
  priority?: boolean;
  source?: string;
  updated?: string | null;
}>();
const { t, locale } = useI18n();
</script>

<template>
  <section class="banner on-photo">
    <ResponsivePicture
      class="banner-photo"
      :name="photo"
      :position="position"
      :priority="priority ?? true"
      sizes="100vw"
    />
    <div class="banner-scrim" aria-hidden="true" />
    <div class="wrap banner-body">
      <p v-if="kicker" class="banner-kicker">{{ kicker }}</p>
      <h1 class="banner-title">{{ title }}</h1>
      <p v-if="lede" class="banner-lede">{{ lede }}</p>
      <p v-if="source" class="banner-meta">
        {{ t('common.source') }}: {{ source }}.
        <template v-if="updated">
          {{ t('common.updated') }}:
          <time :datetime="updated">{{ formatDateTime(updated, locale) }}</time>.
        </template>
      </p>
      <div v-if="$slots.default" class="banner-extra"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
.banner {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #0d0f12;
  color: #fff;
}

.banner-photo {
  position: absolute;
  inset: 0;
  z-index: -2;
}

.banner-scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    90deg,
    rgb(13 15 18 / 0.92),
    rgb(13 15 18 / 0.78) 60%,
    rgb(13 15 18 / 0.5)
  );
}

.banner-body {
  display: grid;
  gap: 1rem;
  align-content: end;
  min-height: 15rem;
  padding-top: 3rem;
  padding-bottom: 2.25rem;
}

@media (min-width: 820px) {
  .banner-body {
    min-height: 19rem;
  }
}

.banner-kicker {
  font-weight: 700;
  font-size: 0.9rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #f5c518;
}

.banner-title {
  max-width: 22ch;
  color: #fff;
}

.banner-lede {
  max-width: 60ch;
  font-size: 1.15rem;
  color: #e6e9ec;
}

.banner-meta {
  font-size: 0.9rem;
  color: #cfd5db;
}

.banner-extra {
  display: grid;
  gap: 1rem;
}
</style>
