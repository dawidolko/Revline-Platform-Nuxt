<!--
  How to support Revline: a photo banner with the figures that stay true
  whether anyone pays or not (no ads, no trackers, the number of sources),
  what support pays for, the sponsor links (Patronite once its address is
  set) and the ways to help without money: reporting a bug or suggesting a
  Polish source on GitHub.
-->
<script setup lang="ts">
import { FEEDS } from '#shared/sources';
import { REPO_URL } from '~/config/site';

definePageMeta({ layout: 'wide' });

const { t } = useI18n();
const figures = computed(() => [
  { label: t('support.figAds'), value: 0 },
  { label: t('support.figTrackers'), value: 0 },
  { label: t('support.figFeeds'), value: FEEDS.length },
  { label: t('support.figPrice'), value: t('support.figPriceValue') },
]);
const uses = ['use1', 'use2', 'use3'] as const;
const trail = useTrail(() => [{ name: t('nav.support'), to: '/support/' }]);
useSeo(() => ({
  title: t('support.metaTitle'),
  description: t('support.description'),
  breadcrumbs: trail.value,
}));
</script>

<template>
  <div>
    <PageBanner
      :crumbs="trail"
      photo="evening-drive"
      position="50% 55%"
      :kicker="t('nav.support')"
      :title="t('support.title')"
      :lede="t('support.intro')"
      :figures="figures"
    />
    <div class="wrap support-body">
      <section class="support-main" aria-labelledby="support-what">
        <h2 id="support-what">{{ t('support.whatTitle') }}</h2>
        <p class="lede">{{ t('support.what') }}</p>
        <ol class="uses">
          <li v-for="(key, index) in uses" :key="key" class="card use">
            <span class="use-number" aria-hidden="true">{{ index + 1 }}</span>
            <h3>{{ t(`support.${key}Title`) }}</h3>
            <p>{{ t(`support.${key}Text`) }}</p>
          </li>
        </ol>
      </section>

      <aside class="support-card" aria-labelledby="support-give">
        <h2 id="support-give">{{ t('support.giveTitle') }}</h2>
        <p>{{ t('support.free') }}</p>
        <SupportLinks buttons />
        <h3 class="other-title">{{ t('support.otherTitle') }}</h3>
        <ul class="other">
          <li>
            <a rel="noopener noreferrer" :href="`${REPO_URL}/issues`">{{ t('support.bug') }}</a>
          </li>
          <li>
            <a rel="noopener noreferrer" :href="`${REPO_URL}/issues`">{{ t('support.suggest') }}</a>
          </li>
          <li>
            <a rel="noopener noreferrer" :href="REPO_URL">{{ t('support.star') }}</a>
          </li>
        </ul>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.support-body {
  display: grid;
  gap: 2.5rem;
  padding-top: 3rem;
  padding-bottom: 4rem;
}

@media (min-width: 1080px) {
  .support-body {
    grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    align-items: start;
  }
}

.support-main {
  display: grid;
  gap: 1rem;
}

.uses {
  display: grid;
  gap: 1rem;
  margin: 0.5rem 0 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 720px) {
  .uses {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.use {
  display: grid;
  align-content: start;
  gap: 0.5rem;
  padding: 1.25rem;
}

.use-number {
  display: grid;
  place-items: center;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 8px;
  background: var(--asphalt);
  color: var(--signal);
  font:
    800 1.1rem/1 var(--font-display),
    sans-serif;
}

.support-card {
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 14px;
  background: var(--asphalt);
  color: var(--on-asphalt);
}

.support-card :focus-visible {
  outline-color: var(--signal);
}

.support-card p {
  color: var(--on-asphalt-soft);
}

.other-title {
  margin-top: 0.5rem;
  font-size: 1.05rem;
}

.other {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.other a {
  display: inline-flex;
  min-height: 32px;
  align-items: center;
  color: var(--on-asphalt);
}

.other a:hover {
  color: var(--signal);
}
</style>
