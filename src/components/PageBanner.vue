<!--
  The photo banner that opens a page: a licensed photograph behind a dark
  scrim, the breadcrumb trail, a kicker line, the one h1, a lead sentence and room for actions or
  widgets in the default slot, and a row of live figures from the page's data
  beside the text. The scrim keeps white text above 4.5:1 on any part of the
  photo, and the banner has a fixed minimum height so nothing moves while the
  picture loads.
-->
<script setup lang="ts">
import type { Crumb } from '~/composables/useTrail';

defineProps<{
  crumbs?: Crumb[];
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
        <nav v-if="crumbs && crumbs.length > 1" class="crumbs" :aria-label="t('breadcrumb.label')">
          <ol>
            <li v-for="(crumb, index) in crumbs" :key="crumb.path">
              <NuxtLink v-if="index < crumbs.length - 1" :to="crumb.path">{{
                crumb.name
              }}</NuxtLink>
              <span v-else aria-current="page">{{ crumb.name }}</span>
            </li>
          </ol>
        </nav>
        <p v-if="kicker" class="banner-kicker">
          <span class="banner-kicker-band" aria-hidden="true">PL</span
          ><span class="banner-kicker-text">{{ kicker }}</span>
        </p>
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
          <span class="tacho" aria-hidden="true" />
          <dt>{{ figure.label }}</dt>
          <dd><OdoValue :value="figure.value" /></dd>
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
  padding: 0 0.9rem 0.75rem;
  border-radius: 0 0 var(--radius-card) var(--radius-card);
  background: rgb(13 15 18 / 78%) var(--grain);
}

.figure:last-child:nth-child(odd) {
  grid-column: 1 / -1;
}

.figure dd :deep(.odo-text) {
  display: block;
  font-size: clamp(1.05rem, 1.8vw, 1.25rem);
  line-height: 1.2;
}

.figure .tacho {
  margin: 0 -0.9rem 0.4rem;
  border-top: 3px solid #f5c518;
}

.figure dt {
  font-size: 0.8rem;
  font-weight: 600;
  color: #cfd5db;
}

.figure dd {
  margin: 0;
  font:
    800 clamp(1.2rem, 2.4vw, 1.55rem) / 1.15 var(--font-display),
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

.crumbs {
  font-size: 0.9rem;
  color: #cfd5db;
}

.crumbs ol {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.crumbs li + li::before {
  content: '/';
  margin-right: 0.5rem;
  color: #9aa3ab;
}

.crumbs a {
  color: #fff;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.crumbs a:hover {
  text-decoration-thickness: 2px;
}

.crumbs [aria-current='page'] {
  color: #e6e9ec;
}

.banner-kicker {
  display: inline-flex;
  align-items: stretch;
  justify-self: start;
  overflow: hidden;
  border: 2px solid #111418;
  border-radius: 5px;
  background: #fff;
  color: #111418;
  font:
    700 0.95rem/1 var(--font-display),
    sans-serif;
  letter-spacing: 0.02em;
}

.banner-kicker-band {
  display: flex;
  align-items: flex-end;
  padding: 0.5rem 0.3rem 0.2rem;
  background: var(--plate-blue);
  color: #fff;
  font:
    600 0.6rem/1 var(--font-text),
    sans-serif;
}

.banner-kicker-text {
  padding: 0.45rem 0.7rem 0.4rem 0.6rem;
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
