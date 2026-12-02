<!--
  The hero of the front page: the road photograph behind a scrim, the one h1,
  the question Revline answers, the two main actions and four live figures
  from the latest snapshots (headlines, recalls, sources read, the most
  recalled make), each with the time it was read. The photograph is preloaded
  and sized by the picture element, so the largest paint is the headline.
-->
<script setup lang="ts">
import type { HomeStats } from '#shared/stats';
import { PHOTOS } from '#shared/photos';

const props = defineProps<{
  stats: HomeStats;
  feedsOk: number;
  feedsTotal: number;
  generatedAt: string;
  euTotal: number;
  usTotal: number;
}>();
const { t, locale } = useI18n();
const localePath = useLocalePath();

const asOf = computed(() => formatDateTime(props.generatedAt, locale.value));
const top = computed(() => props.stats.topRecallMakes[0]);
const photo = PHOTOS.hero;

useHead({
  link: [
    {
      rel: 'preload',
      as: 'image',
      type: 'image/avif',
      imagesrcset: [480, 720, 960, 1600]
        .map((w) => `/img/${photo.name}-${w}.avif ${w}w`)
        .join(', '),
      imagesizes: '100vw',
      fetchpriority: 'high',
    },
  ],
});
</script>

<template>
  <section class="hero on-photo" aria-labelledby="hero-title">
    <ResponsivePicture class="hero-photo" :name="photo.name" :position="photo.position" priority />
    <div class="hero-scrim" aria-hidden="true" />
    <div class="wrap hero-body">
      <div class="hero-text">
        <p class="hero-kicker">{{ t('home.hero.kicker') }}</p>
        <h1 id="hero-title" class="hero-title">{{ t('home.h1') }}</h1>
        <p class="hero-lede">{{ t('home.hero.lede') }}</p>
        <p class="hero-actions">
          <NuxtLink :to="localePath('garage')" class="btn btn-signal">{{
            t('home.checkCar')
          }}</NuxtLink>
          <NuxtLink :to="localePath('news')" class="btn btn-light">{{
            t('home.allNews')
          }}</NuxtLink>
        </p>
      </div>
      <ul class="hero-tiles" :aria-label="t('home.hero.tiles')">
        <StatTile
          :label="t('home.stat.news')"
          :value="String(stats.news.last24h)"
          :note="t('home.stat.newsNote')"
          :series="stats.news.perDay"
          :series-summary="t('home.stat.newsSeries', { values: stats.news.perDay.join(', ') })"
          :as-of="generatedAt"
          :as-of-label="asOf"
        />
        <StatTile
          :label="t('home.stat.recalls')"
          :value="String(stats.recalls.last30d)"
          :note="t('home.stat.recallsNote', { eu: stats.recalls.eu30d, us: stats.recalls.us30d })"
          :series="stats.recalls.perWeek"
          :series-summary="
            t('home.stat.recallsSeries', { values: stats.recalls.perWeek.join(', ') })
          "
          :as-of="generatedAt"
          :as-of-label="asOf"
        />
        <StatTile
          :label="t('home.stat.feeds')"
          :value="`${feedsOk}/${feedsTotal}`"
          :note="t('home.stat.feedsNote')"
          :ratio="feedsTotal ? feedsOk / feedsTotal : 0"
          :as-of="generatedAt"
          :as-of-label="asOf"
        />
        <StatTile
          v-if="top"
          :label="t('home.stat.top')"
          :value="makeName(top.slug)"
          :slug="top.slug"
          :note="t('home.stat.topNote', { n: top.count })"
          :ratio="Math.min(top.count / Math.max(stats.recalls.last30d, top.count, 1), 1)"
          :as-of="generatedAt"
          :as-of-label="asOf"
        />
      </ul>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #0d0f12;
  color: #fff;
}

.hero-photo {
  position: absolute;
  inset: 0;
  z-index: -2;
}

.hero-scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(
    90deg,
    rgb(13 15 18 / 0.93),
    rgb(13 15 18 / 0.82) 55%,
    rgb(13 15 18 / 0.55)
  );
}

.hero-body {
  display: grid;
  gap: 2rem;
  padding-top: 2.5rem;
  padding-bottom: 2.5rem;
  min-height: 34rem;
  align-content: center;
}

@media (min-width: 1080px) {
  .hero-body {
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    align-items: center;
    gap: 3rem;
    padding-top: 4rem;
    padding-bottom: 4rem;
  }
}

.hero-text {
  display: grid;
  gap: 1.1rem;
  justify-items: start;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.3rem 0.8rem 0.3rem 0.65rem;
  border: 1px solid rgb(245 197 24 / 55%);
  border-radius: 999px;
  background: rgb(13 15 18 / 55%);
  font-size: 0.9rem;
  font-weight: 700;
  color: #f5c518;
}

.hero-kicker::before {
  content: '';
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: #f5c518;
  box-shadow: 0 0 0 0 rgb(245 197 24 / 60%);
}

@media (prefers-reduced-motion: no-preference) {
  .hero-kicker::before {
    animation: live 2.4s ease-out infinite;
  }
}

@keyframes live {
  70% {
    box-shadow: 0 0 0 7px rgb(245 197 24 / 0%);
  }
  100% {
    box-shadow: 0 0 0 0 rgb(245 197 24 / 0%);
  }
}

.hero-title {
  color: #fff;
  max-width: 16ch;
  font-size: clamp(2.1rem, 5.4vw, 3.6rem);
}

.hero-lede {
  max-width: 52ch;
  font-size: 1.15rem;
  color: #e6e9ec;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.btn-light {
  border-color: #fff;
  color: #fff;
}

.btn-light:hover {
  background: #fff;
  color: #16191d;
}

.hero-tiles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
}
</style>
