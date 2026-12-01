<!--
  Recalls from the EU Safety Gate (motor vehicle alerts, two years) and NHTSA
  (passenger car makes, two years), newest first. The first screen is
  prerendered; the filters by registry, make and search word work on the full
  snapshots, which the browser loads from /data/ when the page opens.
-->
<script setup lang="ts">
import { MAKES } from '#shared/taxonomy';
import type { RecallSnapshot } from '#shared/types';
import { SITE_URL } from '~/config/site';

const PAGE = 24;
const { t, locale } = useI18n();
const route = useRoute();
const { data: first } = await useFetch('/api/recalls', { key: 'recalls' });
const eu = useSnapshot<RecallSnapshot>('recalls-eu.json');
const us = useSnapshot<RecallSnapshot>('recalls-us.json');

const source = ref('');
const make = ref('');
const query = ref('');
const limit = ref(PAGE);

onMounted(() => {
  const q = route.query;
  if (typeof q.make === 'string' && MAKES.some((m) => m.slug === q.make)) make.value = q.make;
  if (q.source === 'eu' || q.source === 'us') source.value = q.source;
});

watch([source, make, query], () => {
  limit.value = PAGE;
});

const loaded = computed(() => Boolean(eu.data.value && us.data.value));
const all = computed(() =>
  loaded.value
    ? [...(eu.data.value?.items ?? []), ...(us.data.value?.items ?? [])].sort(
        (a, b) => b.date.localeCompare(a.date) || a.source.localeCompare(b.source),
      )
    : (first.value?.items ?? []),
);

const filtered = computed(() => {
  const words = query.value.trim().toLowerCase();
  return all.value.filter((recall) => {
    if (source.value && recall.source !== source.value) return false;
    if (make.value && !recall.makes.includes(make.value)) return false;
    if (words) {
      const haystack = [
        recall.brand,
        ...recall.models.map((model) => model.name),
        recall.text.en?.hazard ?? '',
        recall.text.pl?.hazard ?? '',
        recall.component ?? '',
        recall.id,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(words)) return false;
    }
    return true;
  });
});

const total = computed(() =>
  loaded.value
    ? filtered.value.length
    : (first.value?.eu.total ?? 0) + (first.value?.us.total ?? 0),
);
const shown = computed(() => filtered.value.slice(0, limit.value));

useSeo(() => ({
  title: t('recalls.title'),
  description: t('recalls.description'),
  jsonLd: [
    {
      '@type': 'Dataset',
      name: t('recalls.datasetName'),
      description: t('recalls.description'),
      url: `${SITE_URL}${locale.value === 'en' ? '/en/recalls/' : '/wycofania/'}`,
      isAccessibleForFree: true,
      dateModified: first.value?.us.generatedAt,
      creator: [
        {
          '@type': 'Organization',
          name: 'European Commission (Safety Gate)',
          url: 'https://ec.europa.eu/safety-gate-alerts/',
        },
        {
          '@type': 'Organization',
          name: 'National Highway Traffic Safety Administration',
          url: 'https://www.nhtsa.gov/',
        },
      ],
      distribution: [
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: `${SITE_URL}/data/recalls-eu.json`,
        },
        {
          '@type': 'DataDownload',
          encodingFormat: 'application/json',
          contentUrl: `${SITE_URL}/data/recalls-us.json`,
        },
      ],
    },
  ],
}));
</script>

<template>
  <div class="page-stack">
    <header class="page-head">
      <h1>{{ t('recalls.title') }}</h1>
      <p class="lede">{{ t('recalls.intro') }}</p>
    </header>

    <form class="filters panel" role="search" :aria-label="t('recalls.filters')" @submit.prevent>
      <div class="field">
        <label for="recall-q">{{ t('recalls.search') }}</label>
        <input id="recall-q" v-model="query" class="input" type="search" autocomplete="off" />
      </div>
      <div class="field">
        <label for="recall-source">{{ t('recalls.source') }}</label>
        <select id="recall-source" v-model="source" class="input">
          <option value="">{{ t('recalls.allSources') }}</option>
          <option value="eu">EU Safety Gate</option>
          <option value="us">NHTSA (USA)</option>
        </select>
      </div>
      <div class="field">
        <label for="recall-make">{{ t('recalls.make') }}</label>
        <select id="recall-make" v-model="make" class="input">
          <option value="">{{ t('news.allMakes') }}</option>
          <option v-for="item in MAKES" :key="item.slug" :value="item.slug">{{ item.name }}</option>
        </select>
      </div>
    </form>

    <p class="muted">
      {{ t('recalls.garageHint') }}
      <NuxtLinkLocale to="garage">{{ t('recalls.garageLink') }}</NuxtLinkLocale>
    </p>

    <p class="count" role="status">{{ t('recalls.count', { shown: shown.length, total }) }}</p>
    <p v-if="loaded && filtered.length === 0" class="empty">{{ t('recalls.empty') }}</p>

    <div class="recall-grid">
      <RecallCard
        v-for="recall in shown"
        :key="`${recall.source}-${recall.id}`"
        :recall="recall"
        :heading-level="2"
      />
    </div>

    <p v-if="shown.length < total">
      <button type="button" class="btn btn-signal" :disabled="!loaded" @click="limit += PAGE">
        {{ t('recalls.more') }}
      </button>
    </p>

    <SourceNote
      :sources="'EU Safety Gate, NHTSA'"
      :max-age-hours="36"
      :updated="first?.us.generatedAt"
    >
      {{
        t('recalls.sourceLine', {
          report: first?.eu.lastReport ?? '',
          date: formatDate(first?.eu.sourceUpdated, locale),
          us: formatDate(first?.us.sourceUpdated, locale),
        })
      }}
    </SourceNote>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}

@media (min-width: 820px) {
  .filters {
    grid-template-columns: 2fr 1fr 1fr;
    align-items: end;
  }
}

.count {
  font-weight: 600;
}

.recall-grid {
  display: grid;
  gap: 1.25rem;
}

@media (min-width: 1080px) {
  .recall-grid {
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}
</style>
