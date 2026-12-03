<!--
  The live panel under the ticker: today against a week ago for headlines and
  recalls, the five most recalled makes of the last 90 days as bars, and the
  state of every data source with the time of its last read. All figures come
  from the snapshots; a snapshot older than its refresh interval times three is
  labelled stale.
-->
<script setup lang="ts">
import type { HomeStats } from '#shared/stats';

const props = defineProps<{
  stats: HomeStats;
  feeds: { id: string; ok: boolean; count: number }[];
  generatedAt: string;
  eu: { sourceUpdated: string | null; lastReport: string | null; generatedAt: string };
  us: { sourceUpdated: string | null; generatedAt: string };
}>();
const { t, locale } = useI18n();
const localePath = useLocalePath();

const max = computed(() => Math.max(...props.stats.topRecallMakes.map((m) => m.count), 1));
const rows = computed(() => [
  { key: 'news', ...props.stats.news.compare },
  { key: 'recalls', ...props.stats.recalls.compare },
]);
const widest = (row: { now: number; before: number }) => Math.max(row.now, row.before, 1);
</script>

<template>
  <section class="section section-alt" aria-labelledby="live-title">
    <div class="wrap">
      <div class="section-head">
        <h2 id="live-title">{{ t('home.live.title') }}</h2>
        <p class="muted">{{ t('home.live.intro') }}</p>
      </div>
      <div class="live-grid">
        <article class="card live-card">
          <h3>{{ t('home.live.compare') }}</h3>
          <dl class="compare">
            <template v-for="row in rows" :key="row.key">
              <dt>{{ t(`home.live.${row.key}`) }}</dt>
              <dd>
                <span class="bar-line">
                  <span class="bar-label">{{ t('home.live.now') }}</span>
                  <span class="bar"
                    ><span class="bar-fill" :style="{ width: `${(row.now / widest(row)) * 100}%` }"
                  /></span>
                  <strong>{{ row.now }}</strong>
                </span>
                <span class="bar-line">
                  <span class="bar-label">{{ t('home.live.before') }}</span>
                  <span class="bar"
                    ><span
                      class="bar-fill bar-before"
                      :style="{ width: `${(row.before / widest(row)) * 100}%` }"
                  /></span>
                  <strong>{{ row.before }}</strong>
                </span>
              </dd>
            </template>
          </dl>
        </article>

        <article class="card live-card">
          <h3>{{ t('home.live.topTitle') }}</h3>
          <ol v-if="stats.topRecallMakes.length" class="top-list">
            <li v-for="entry in stats.topRecallMakes" :key="entry.slug">
              <NuxtLink
                class="top-make"
                :to="localePath({ name: 'makes-make', params: { make: entry.slug } })"
              >
                <MakeLogo :slug="entry.slug" :size="20" />
                {{ makeName(entry.slug) }}
              </NuxtLink>
              <span class="bar"
                ><span
                  class="bar-fill bar-recall"
                  :style="{ width: `${(entry.count / max) * 100}%` }"
              /></span>
              <strong>{{ entry.count }}</strong>
            </li>
          </ol>
          <p v-else class="muted">{{ t('home.live.noTop') }}</p>
        </article>

        <article class="card live-card">
          <h3>{{ t('home.live.sourcesTitle') }}</h3>
          <p class="feeds-summary">
            {{
              t('home.live.feedsOk', {
                ok: feeds.filter((feed) => feed.ok).length,
                total: feeds.length,
              })
            }}
          </p>
          <ul class="feed-pills">
            <li v-for="feed in feeds" :key="feed.id" :class="{ 'is-bad': !feed.ok }">
              <span class="dot" :class="feed.ok ? 'dot-ok' : 'dot-bad'" aria-hidden="true" />
              {{ feedName(feed.id)
              }}<span class="sr-only">: {{ feed.ok ? t('sources.ok') : t('sources.failed') }}</span>
            </li>
          </ul>
          <ul class="source-status">
            <li>
              <span class="dot dot-ok" aria-hidden="true" />
              <span>EU Safety Gate</span>
              <span class="muted">{{ formatDate(eu.sourceUpdated, locale) }}</span>
            </li>
            <li>
              <span class="dot dot-ok" aria-hidden="true" />
              <span>NHTSA</span>
              <span class="muted">{{ formatDate(us.sourceUpdated, locale) }}</span>
            </li>
          </ul>
          <p class="source-note">
            {{ t('common.updated') }}:
            <time :datetime="generatedAt">{{ formatDateTime(generatedAt, locale) }}</time>.
            <NuxtLink :to="localePath('sources')">{{ t('home.live.allSources') }}</NuxtLink>
          </p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.live-grid {
  display: grid;
  gap: 1.25rem;
}

@media (min-width: 1080px) {
  .live-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.live-card {
  display: grid;
  gap: 1rem;
  align-content: start;
  padding: 1.25rem;
}

.compare {
  display: grid;
  gap: 0.9rem;
  margin: 0;
}

.compare dt {
  font-weight: 600;
}

.compare dd {
  display: grid;
  gap: 0.35rem;
  margin: 0.35rem 0 0;
}

.bar-line,
.top-list li {
  display: grid;
  grid-template-columns: 6.5rem minmax(0, 1fr) 2.5rem;
  align-items: center;
  gap: 0.6rem;
}

.top-list li {
  grid-template-columns: minmax(0, 8rem) minmax(0, 1fr) 2.5rem;
}

.bar-label {
  font-size: 0.88rem;
  color: var(--ink-soft);
}

.bar {
  display: block;
  height: 0.7rem;
  border-radius: 2px;
  background: var(--line);
}

.bar-fill {
  display: block;
  height: 100%;
  border-radius: 2px;
  background: var(--ink);
}

.bar-before {
  background: var(--ink-soft);
}

.bar-recall {
  background: var(--recall-solid);
}

.bar-line strong,
.top-list strong {
  text-align: right;
  font-family: var(--font-display), sans-serif;
}

.top-list {
  display: grid;
  gap: 0.7rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.top-make {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-weight: 600;
  text-decoration: none;
  min-height: 24px;
}

.top-make:hover {
  text-decoration: underline;
}

.feeds-summary {
  font-weight: 600;
}

.feed-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.feed-pills li {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.15rem 0.55rem;
  border: 1px solid var(--line-soft);
  border-radius: 999px;
  background: var(--surface-2);
  font-size: 0.82rem;
}

.feed-pills .is-bad {
  border-color: var(--recall-solid);
  color: var(--recall);
}

.source-status {
  display: grid;
  padding-top: 0.6rem;
  border-top: 1px solid var(--line-soft);
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.95rem;
}

.source-status li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.5rem;
}

.dot {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 50%;
}

.dot-ok {
  background: #1a7f37;
}

.dot-bad {
  background: var(--recall-solid);
}
</style>
