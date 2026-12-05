<!--
  Where every piece of data comes from: each publisher feed with what Revline
  shows from it and why, the result of its last read, and the two recall
  registries with their update times and reuse terms, then the credits for
  every photograph, the notice about brand names and logos, and the fonts.
-->
<script setup lang="ts">
import { PHOTOS } from '#shared/photos';

import { FEEDS, RECALL_SOURCES } from '#shared/sources';
import { SITE_URL } from '~/config/site';
import credits from '../../public/credits.json';

definePageMeta({ layout: 'wide' });

const { t, te, locale } = useI18n();
const { data } = await useFetch('/api/sources', { key: 'sources' });
const status = computed(() =>
  Object.fromEntries((data.value?.feeds ?? []).map((feed) => [feed.id, feed])),
);

const facts = computed(() => [
  { label: t('facts.publishers'), value: FEEDS.length },
  { label: t('facts.polish'), value: FEEDS.filter((feed) => feed.lang === 'pl').length },
  { label: t('facts.registries'), value: 2 },
  { label: t('facts.photos'), value: credits.images.length },
]);

const sections = computed(() => [
  { id: 'feeds', label: t('sections.feeds') },
  { id: 'registries', label: t('sections.registries') },
  { id: 'images', label: t('sections.images') },
  { id: 'brands', label: t('sections.brands') },
  { id: 'refresh', label: t('sections.refresh') },
]);

const trail = useTrail(() => [{ name: t('nav.sources'), to: '/sources/' }]);
useSeo(() => ({
  title: t('sources.metaTitle'),
  breadcrumbs: trail.value,
  description: t('sources.description'),
  jsonLd: [
    {
      '@type': 'Dataset',
      name: t('sources.datasetName'),
      description: t('sources.description'),
      url: `${SITE_URL}${locale.value === 'en' ? '/en/sources/' : '/sources/'}`,
      isAccessibleForFree: true,
      dateModified: data.value?.generatedAt,
      distribution: [
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: `${SITE_URL}/data/news.json`,
        },
      ],
    },
  ],
}));
</script>

<template>
  <div v-if="data">
    <PageBanner
      :crumbs="trail"
      :figures="facts"
      :photo="PHOTOS.sources.name"
      :position="PHOTOS.sources.position"
      :kicker="t('nav.sources')"
      :title="t('sources.title')"
      :lede="t('sources.intro')"
    />
    <PageShell :sections="sections">
      <section id="feeds" aria-labelledby="src-feeds" class="page-stack">
        <h2 id="src-feeds">{{ t('sources.feeds') }}</h2>
        <div class="prose">
          <p>{{ t('sources.policy') }}</p>
          <p>{{ t('sources.policyLead') }}</p>
        </div>
        <div
          class="table-scroll"
          tabindex="0"
          role="region"
          :aria-label="t('sources.tableLabel', { name: t('sources.feeds') })"
        >
          <table class="data-table">
            <caption class="sr-only">
              {{
                t('sources.feedsCaption')
              }}
            </caption>
            <thead>
              <tr>
                <th scope="col">{{ t('sources.publisher') }}</th>
                <th scope="col">{{ t('sources.language') }}</th>
                <th scope="col">{{ t('sources.shown') }}</th>
                <th scope="col">{{ t('sources.lastRead') }}</th>
                <th scope="col">{{ t('sources.items') }}</th>
                <th scope="col">{{ t('sources.terms') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="feed in FEEDS" :key="feed.id">
                <th scope="row">
                  <a rel="noopener noreferrer" :href="feed.homepage">{{ feed.name }}</a>
                </th>
                <td>{{ t(`lang.${feed.lang}`) }}</td>
                <td>{{ feed.lead ? t('sources.withLead') : t('sources.headlineOnly') }}</td>
                <td>
                  <span v-if="status[feed.id]?.ok" class="status-ok">{{ t('sources.ok') }}</span>
                  <span v-else-if="status[feed.id]" class="status-bad">{{
                    t('sources.failed')
                  }}</span>
                  <span v-else class="muted">{{ t('sources.notYet') }}</span>
                </td>
                <td>{{ status[feed.id]?.items ?? 0 }}</td>
                <td>
                  <a rel="noopener noreferrer" :href="feed.terms"
                    >{{ t('sources.readTerms') }}<span class="sr-only">: {{ feed.name }}</span></a
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <SourceNote :sources="t('sources.feedsShort')" :updated="data.generatedAt" />
        <div class="prose">
          <p>{{ t('sources.left') }}</p>
        </div>
      </section>

      <section id="registries" aria-labelledby="src-recalls" class="page-stack">
        <h2 id="src-recalls">{{ t('sources.recalls') }}</h2>
        <div class="recall-sources">
          <article class="panel source-card">
            <h3>
              <a rel="noopener noreferrer" :href="RECALL_SOURCES.eu.homepage">{{
                RECALL_SOURCES.eu.name
              }}</a>
            </h3>
            <p>{{ t('sources.euText') }}</p>
            <p class="muted">
              {{
                t('sources.euState', {
                  report: data.eu.lastReport ?? '',
                  date: formatDate(data.eu.sourceUpdated, locale),
                  total: data.eu.total,
                })
              }}
            </p>
            <p>
              <a rel="noopener noreferrer" :href="RECALL_SOURCES.eu.terms">{{
                t('sources.euTerms')
              }}</a>
            </p>
          </article>
          <article class="panel source-card">
            <h3>
              <a rel="noopener noreferrer" :href="RECALL_SOURCES.us.homepage">{{
                RECALL_SOURCES.us.name
              }}</a>
            </h3>
            <p>{{ t('sources.usText') }}</p>
            <p class="muted">
              {{
                t('sources.usState', {
                  date: formatDate(data.us.sourceUpdated, locale),
                  total: data.us.total,
                })
              }}
            </p>
            <p>
              <a rel="noopener noreferrer" :href="RECALL_SOURCES.us.terms">{{
                t('sources.usTerms')
              }}</a>
            </p>
          </article>
        </div>
      </section>

      <section id="images" aria-labelledby="src-images" class="page-stack">
        <h2 id="src-images">{{ t('sources.imagesTitle') }}</h2>
        <p class="prose">{{ t('sources.imagesIntro') }}</p>
        <div
          class="table-scroll"
          tabindex="0"
          role="region"
          :aria-label="t('sources.tableLabel', { name: t('sources.imagesTitle') })"
        >
          <table class="data-table">
            <caption class="sr-only">
              {{
                t('sources.imagesTitle')
              }}
            </caption>
            <thead>
              <tr>
                <th scope="col">{{ t('sources.imageTitle') }}</th>
                <th scope="col">{{ t('sources.imageAuthor') }}</th>
                <th scope="col">{{ t('sources.imageUse') }}</th>
                <th scope="col">{{ t('sources.imageLicence') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="image in credits.images" :key="image.file">
                <th scope="row">
                  <a
                    rel="noopener noreferrer"
                    :href="image.source"
                    :lang="locale === 'en' ? undefined : 'en'"
                    >{{ image.title }}</a
                  >
                </th>
                <td>{{ image.author }}</td>
                <td>
                  {{
                    te(`sources.use.${termKey(image.use)}`)
                      ? t(`sources.use.${termKey(image.use)}`)
                      : image.use
                  }}
                </td>
                <td>
                  <a rel="noopener noreferrer" :href="image.licenceUrl">{{ image.licence }}</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="brands" aria-labelledby="src-brands" class="prose">
        <h2 id="src-brands">{{ t('sources.brandsTitle') }}</h2>
        <p>{{ t('sources.brandsText') }}</p>
        <h2 id="src-fonts">{{ t('sources.fontsTitle') }}</h2>
        <p>{{ t('sources.fontsText') }}</p>
      </section>

      <section id="refresh" aria-labelledby="src-refresh" class="prose">
        <h2 id="src-refresh">{{ t('sources.refreshTitle') }}</h2>
        <p>{{ t('sources.refresh') }}</p>
      </section>
      <NextSteps current="sources" />
    </PageShell>
  </div>
</template>

<style scoped>
.recall-sources {
  display: grid;
  gap: 1.25rem;
}

@media (min-width: 820px) {
  .recall-sources {
    grid-template-columns: 1fr 1fr;
  }
}

.source-card {
  display: grid;
  gap: 0.6rem;
  padding: 1.25rem;
  align-content: start;
}
</style>
