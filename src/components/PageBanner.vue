<!--
  The photo banner that opens a page: a licensed photograph behind a dark
  scrim, a kicker line, the one h1, a lead sentence and room for actions or
  widgets in the default slot, and a row of live figures from the page's data
  beside the text. The scrim keeps white text above 4.5:1 on any part of the
  photo, and the banner has a fixed minimum height so nothing moves while the
  picture loads.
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
  figures?: { label: string; value: string | number }[];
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
    <div class="wrap banner-body" :class="{ 'has-figures': figures?.length }">
      <div class="banner-text">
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
      <dl v-if="figures?.length" class="banner-figures" :aria-label="t('toc.facts')">
        <div v-for="figure in figures" :key="figure.label" class="figure">
          <dt>{{ figure.label }}</dt>
          <dd>{{ figure.value }}</dd>
        </div>
      </dl>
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
  gap: 1.75rem 3rem;
  align-content: end;
  align-items: end;
  min-height: 15rem;
  padding-top: 3rem;
  padding-bottom: 2.25rem;
}

.banner-text {
  display: grid;
  gap: 1rem;
}

@media (min-width: 1080px) {
  .banner-body.has-figures {
    grid-template-columns: minmax(0, 1fr) minmax(0, 24rem);
  }
}

.banner-figures {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  margin: 0;
}

.figure {
  display: grid;
  align-content: start;
  gap: 0.2rem;
  padding: 0.75rem 0.9rem;
  border-top: 3px solid #f5c518;
  border-radius: 4px 4px 10px 10px;
  background: rgb(13 15 18 / 72%);
}

.figure dt {
  font-size: 0.8rem;
  font-weight: 600;
  color: #cfd5db;
}

.figure dd {
  margin: 0;
  font:
    800 clamp(1.2rem, 2.4vw, 1.55rem) / 1.15 'Sora',
    sans-serif;
  font-variant-numeric: tabular-nums;
  color: #fff;
  overflow-wrap: anywhere;
}

@media (min-width: 820px) {
  .banner-body {
    min-height: 19rem;
  }
}

.banner-kicker {
  justify-self: start;
  padding: 0.25rem 0.75rem;
  border: 1px solid rgb(245 197 24 / 55%);
  border-radius: 999px;
  background: rgb(13 15 18 / 55%);
  font-weight: 700;
  font-size: 0.88rem;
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
