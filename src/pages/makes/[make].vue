<!--
  One make: its headlines from the last two weeks and its recalls from both
  registries, with a switch to follow the make in the news feed.
-->
<script setup lang="ts">
import { photoFor } from '#shared/photos';
import { newsFirst, recallsFirst } from '#shared/order';
import type { NewsSnapshot, RecallSnapshot } from '#shared/types';

import { SITE_NAME, SITE_URL } from '~/config/site';

definePageMeta({ layout: 'wide' });

const { t, locale } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const slug = computed(() => String(route.params.make ?? ''));
const { data, error } = await useFetch(() => `/api/make/${slug.value}`, {
  key: `make-${slug.value}-${locale.value}`,
  query: { lang: locale.value },
});
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true });
}
const { state: followed } = useStoredState<string[]>('revline.makes', () => []);
const photo = computed(() => photoFor(slug.value));
const newsSnap = useSnapshot<NewsSnapshot>('news.json');
const eu = useSnapshot<RecallSnapshot>('recalls-eu.json');
const us = useSnapshot<RecallSnapshot>('recalls-us.json');
const sections = computed(() => [
  { id: 'news', label: t('sections.news') },
  { id: 'recalls', label: t('sections.recalls') },
]);
const allNews = computed(() =>
  newsSnap.data.value
    ? newsFirst(
        newsSnap.data.value.items.filter((item) => item.makes.includes(slug.value)),
        locale.value,
      )
    : (data.value?.news ?? []),
);
const allRecalls = computed(() =>
  eu.data.value && us.data.value
    ? recallsFirst(
        [...eu.data.value.items, ...us.data.value.items]
          .filter((recall) => recall.makes.includes(slug.value))
          .sort((a, b) => b.date.localeCompare(a.date) || a.source.localeCompare(b.source)),
        locale.value,
      )
    : (data.value?.recalls ?? []),
);
const newsTotal = computed(() => data.value?.newsTotal ?? 0);
const facts = computed(() => [
  { label: t('facts.news'), value: data.value?.newsTotal ?? 0 },
  {
    label: t('facts.polish'),
    value: (data.value?.news ?? []).filter((item) => item.lang === 'pl').length,
  },
  { label: t('facts.recalls'), value: data.value?.recallsTotal ?? 0 },
]);
const recallsTotal = computed(() => data.value?.recallsTotal ?? 0);
const newsPager = usePagination(newsTotal, 'n', 10);
const recallsPager = usePagination(recallsTotal, 'r', 10);
const newsShown = computed(() => newsPager.slice(allNews.value));
const recallsShown = computed(() => recallsPager.slice(allRecalls.value));
const following = computed(() => followed.value.includes(slug.value));

function toggle() {
  followed.value = following.value
    ? followed.value.filter((m) => m !== slug.value)
    : [...followed.value, slug.value].sort();
}

const makeLabel = computed(() => data.value?.make.name ?? '');
const trail = useTrail(() => [
  { name: t('nav.makes'), to: '/makes/' },
  { name: makeLabel.value, to: `/makes/${slug.value}/` },
]);
const metaTitle = computed(() =>
  fitLength(
    [1, 2, 3].map((n) => `${t(`make.metaTitle${n}`, { make: makeLabel.value })} | ${SITE_NAME}`),
    50,
    60,
  ),
);
const metaDescription = computed(() =>
  fitLength(
    [1, 2, 3].map((n) => t(`make.description${n}`, { make: makeLabel.value })),
    140,
    160,
  ),
);

useSeo(() => ({
  title: metaTitle.value,
  description: metaDescription.value,
  breadcrumbs: trail.value,
  jsonLd: [
    {
      '@type': 'CollectionPage',
      name: t('make.title', { make: data.value?.make.name ?? '' }),
      url: `${SITE_URL}${withSlash(route.path)}`,
      inLanguage: locale.value === 'en' ? 'en-GB' : 'pl-PL',
      about: { '@type': 'Brand', name: data.value?.make.name },
    },
  ],
}));
</script>

<template>
  <div v-if="data">
    <PageBanner
      :crumbs="trail"
      :figures="facts"
      :photo="photo.name"
      :position="photo.position"
      :kicker="t('banner.make')"
      :title="t('make.title', { make: data.make.name })"
      :source="t('make.source')"
      :updated="data.generatedAt"
    >
      <p class="make-badge">
        <MakePlate :slug="slug" :label="data.make.name" />
        <button
          type="button"
          class="btn btn-light"
          :aria-pressed="following ? 'true' : 'false'"
          @click="toggle"
        >
          {{ t('make.follow') }}
        </button>
      </p>
    </PageBanner>
    <PageShell :sections="sections">
      <section id="news" aria-labelledby="make-news" class="make-col">
        <h2 id="make-news">{{ t('make.news', data.newsTotal) }}</h2>
        <p v-if="data.news.length === 0" class="empty">{{ t('make.noNews') }}</p>
        <div class="make-list">
          <NewsRow v-for="item in newsShown" :key="item.id" :item="item" show-date />
        </div>
        <PaginationBar
          id="make-news-pager"
          :label="t('pager.label', { list: t('sections.news') })"
          :total="newsTotal"
          :page="newsPager.page.value"
          :size="newsPager.size.value"
          :pages="newsPager.pages.value"
          :from="newsPager.from.value"
          :to="newsPager.to.value"
          @update:page="newsPager.setPage"
          @update:size="newsPager.setSize"
        />
      </section>
      <section id="recalls" aria-labelledby="make-recalls" class="make-col">
        <h2 id="make-recalls">{{ t('make.recalls', data.recallsTotal) }}</h2>
        <p v-if="data.recalls.length === 0" class="empty">{{ t('make.noRecalls') }}</p>
        <RecallCard
          v-for="recall in recallsShown"
          :key="`${recall.source}-${recall.id}`"
          :recall="recall"
        />
        <PaginationBar
          id="make-recalls-pager"
          :label="t('pager.label', { list: t('sections.recalls') })"
          :total="recallsTotal"
          :page="recallsPager.page.value"
          :size="recallsPager.size.value"
          :pages="recallsPager.pages.value"
          :from="recallsPager.from.value"
          :to="recallsPager.to.value"
          @update:page="recallsPager.setPage"
          @update:size="recallsPager.setSize"
        />
        <p v-if="recallsTotal > 0">
          <NuxtLink :to="{ path: localePath('recalls'), query: { make: data.make.slug } }">{{
            t('make.allRecalls')
          }}</NuxtLink>
        </p>
      </section>

      <AppCarousel v-if="data.related.length" :label="t('make.related')" width="min(78%, 16rem)">
        <template #head>
          <h2 class="related-title">{{ t('make.related') }}</h2>
        </template>
        <li v-for="other in data.related" :key="other.slug">
          <MakeCard
            :slug="other.slug"
            :name="other.name"
            :to="localePath({ name: 'makes-make', params: { make: other.slug } })"
            :lines="[t('makes.news', other.news)]"
          />
        </li>
      </AppCarousel>

      <SourceNote :sources="t('make.source')" :updated="data.generatedAt" />
      <NextSteps current="make" />
    </PageShell>
  </div>
</template>

<style scoped>
.make-badge {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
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

.make-list {
  display: grid;
  padding: 0.25rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  box-shadow: var(--shadow-card);
}

.make-list > * {
  padding: 1rem 0;
}

.make-list > * + * {
  border-top: 1px solid var(--line-soft);
}

.related-title {
  font-size: 1.5rem;
}

.make-col {
  display: grid;
  gap: 1.25rem;
  align-content: start;
}
</style>
