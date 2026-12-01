<!--
  Where every piece of data comes from: each publisher feed with what Revline
  shows from it and why, the result of its last read, and the two recall
  registries with their update times and reuse terms.
-->
<script setup lang="ts">
import { FEEDS, RECALL_SOURCES } from '#shared/sources';
import { SITE_URL } from '~/config/site';

const { t, locale } = useI18n();
const { data } = await useFetch('/api/sources', { key: 'sources' });
const status = computed(() =>
  Object.fromEntries((data.value?.feeds ?? []).map((feed) => [feed.id, feed])),
);

useSeo(() => ({
  title: t('sources.title'),
  description: t('sources.description'),
  jsonLd: [
    {
      '@type': 'Dataset',
      name: t('sources.datasetName'),
      description: t('sources.description'),
      url: `${SITE_URL}${locale.value === 'en' ? '/en/sources/' : '/zrodla/'}`,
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
  <div v-if="data" class="page-stack">
    <header class="page-head">
      <h1>{{ t('sources.title') }}</h1>
      <p class="lede">{{ t('sources.intro') }}</p>
    </header>

    <section aria-labelledby="src-feeds" class="page-stack">
      <h2 id="src-feeds">{{ t('sources.feeds') }}</h2>
      <div class="prose">
        <p>{{ t('sources.policy') }}</p>
        <p>{{ t('sources.policyLead') }}</p>
      </div>
      <div class="table-scroll" tabindex="0" role="region" :aria-label="t('sources.feeds')">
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

    <section aria-labelledby="src-recalls" class="page-stack">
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

    <section aria-labelledby="src-refresh" class="prose">
      <h2 id="src-refresh">{{ t('sources.refreshTitle') }}</h2>
      <p>{{ t('sources.refresh') }}</p>
    </section>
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
