<!--
  The news feed: every headline from the last two weeks, filtered by the makes
  the reader follows, by topic, by language and by a search word. The first
  forty headlines are prerendered; the filters work on the full snapshot,
  which the browser loads from /data/news.json. Followed makes are kept in
  localStorage, and the filter state can come from the address (?topic=ev).
  On the Polish version Polish headlines come first by default; English ones
  follow under their own divider, each marked EN.
-->
<script setup lang="ts">
import { PHOTOS } from '#shared/photos';

import { newsFirst } from '#shared/order';
import { safeHref } from '#shared/safe-url';
import { MAKES, TOPICS } from '#shared/taxonomy';
import type { NewsSnapshot } from '#shared/types';

definePageMeta({ layout: 'wide' });

const { t, locale } = useI18n();
const route = useRoute();
const { data: first } = await useFetch('/api/news', {
  key: `news-${locale.value}`,
  query: { lang: locale.value },
});
const { data: full } = useSnapshot<NewsSnapshot>('news.json');
const { state: followed } = useStoredState<string[]>('revline.makes', () => []);

const topic = ref('');
const make = ref('');
const language = ref('');
const query = ref('');
const onlyMine = ref(false);
const order = ref<'reader' | 'newest'>('reader');

onMounted(() => {
  const q = route.query;
  if (typeof q.topic === 'string' && (TOPICS as readonly string[]).includes(q.topic))
    topic.value = q.topic;
  if (typeof q.make === 'string' && MAKES.some((m) => m.slug === q.make)) make.value = q.make;
  if (q.lang === 'pl' || q.lang === 'en') language.value = q.lang;
});

const sections = computed(() => [
  { id: 'filters', label: t('sections.filters') },
  { id: 'headlines', label: t('sections.headlines') },
]);

const facts = computed(() => [
  { label: t('facts.headlines'), value: formatNumber(first.value?.total ?? 0, locale.value) },
  { label: t('facts.polish'), value: formatNumber(first.value?.totalPl ?? 0, locale.value) },
  { label: t('facts.feeds'), value: first.value?.feedsOk ?? 0 },
  { label: t('facts.updated'), value: formatDateTime(first.value?.generatedAt, locale.value) },
]);

const items = computed(() => {
  const source = full.value?.items ?? first.value?.items ?? [];
  return order.value === 'reader' ? newsFirst(source, locale.value) : source;
});
const readerOrder = computed(() => locale.value !== 'en' && order.value === 'reader');
const filtering = computed(() =>
  Boolean(topic.value || make.value || language.value || query.value || onlyMine.value),
);

const filtered = computed(() => {
  const words = query.value.trim().toLowerCase();
  return items.value.filter((item) => {
    if (topic.value && !item.topics.includes(topic.value as (typeof TOPICS)[number])) return false;
    if (make.value && !item.makes.includes(make.value)) return false;
    if (language.value && item.lang !== language.value) return false;
    if (onlyMine.value && !item.makes.some((m) => followed.value.includes(m))) return false;
    if (words && !`${item.title} ${item.lead ?? ''}`.toLowerCase().includes(words)) return false;
    return true;
  });
});

const total = computed(() => (full.value ? filtered.value.length : (first.value?.total ?? 0)));
const pager = usePagination(total);
const shown = computed(() => pager.slice(filtered.value));

watch([topic, make, language, query, onlyMine, order], pager.reset);

const days = computed(() => {
  const groups: {
    key: string;
    day: string;
    lang: string;
    other: boolean;
    items: typeof shown.value;
  }[] = [];
  for (const item of shown.value) {
    const day = dayKey(item.published);
    const last = groups[groups.length - 1];
    const lang = readerOrder.value ? item.lang : 'all';
    if (last && last.day === day && last.lang === lang) last.items.push(item);
    else
      groups.push({
        key: `${lang}-${day}`,
        day,
        lang,
        other: readerOrder.value && lang !== 'pl' && (!last || last.lang === 'pl'),
        items: [item],
      });
  }
  return groups;
});

function showTopic(value: string) {
  topic.value = value;
  nextTick(() =>
    document.getElementById('headlines')?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    }),
  );
}

function toggleFollow(slug: string) {
  followed.value = followed.value.includes(slug)
    ? followed.value.filter((m) => m !== slug)
    : [...followed.value, slug].sort();
}

const trail = useTrail(() => [{ name: t('nav.news'), to: '/news/' }]);
useSeo(() => ({
  title: t('news.metaTitle'),
  description: t('news.description'),
  breadcrumbs: trail.value,
}));
</script>

<template>
  <div>
    <PageBanner
      :crumbs="trail"
      :figures="facts"
      :photo="PHOTOS.news.name"
      :position="PHOTOS.news.position"
      :kicker="t('banner.news')"
      :title="t('news.title')"
      :lede="t('news.intro')"
      :source="t('news.sourceLine', { feeds: first?.feedsOk ?? 0 })"
      :updated="first?.generatedAt"
    />
    <PageShell :sections="sections">
      <section id="filters" class="page-stack">
        <h2 class="sr-only">{{ t('sections.filters') }}</h2>
        <AppCarousel
          v-if="first?.topics.length"
          :label="t('news.topicsTitle')"
          width="min(84%, 19rem)"
        >
          <template #head>
            <h3 class="slider-title">{{ t('news.topicsTitle') }}</h3>
            <p class="muted">{{ t('news.topicsIntro') }}</p>
          </template>
          <li v-for="entry in first.topics" :key="entry.topic">
            <article class="card topic-card" :class="`topic-${entry.topic}`">
              <p class="topic-top">
                <span class="topic-name">{{ t(`topics.${entry.topic}`) }}</span>
                <span class="topic-count">{{ formatNumber(entry.count, locale) }}</span>
              </p>
              <ul class="topic-items">
                <li v-for="item in entry.items" :key="item.id">
                  <a
                    rel="noopener noreferrer"
                    :href="safeHref(item.url, '#', { allowHttp: true })"
                    :lang="item.lang !== locale ? item.lang : undefined"
                    >{{ item.title }}</a
                  >
                  <span class="topic-source"
                    >{{ feedName(item.source) }}
                    <span v-if="item.lang !== locale" class="lang-badge"
                      >{{ item.lang.toUpperCase()
                      }}<span class="sr-only">, {{ t(`lang.${item.lang}`) }}</span></span
                    ></span
                  >
                </li>
              </ul>
              <button type="button" class="btn topic-btn" @click="showTopic(entry.topic)">
                {{ t('news.topicShow', { topic: t(`topics.${entry.topic}`).toLowerCase() }) }}
              </button>
            </article>
          </li>
        </AppCarousel>
        <form class="filters panel" role="search" :aria-label="t('news.filters')" @submit.prevent>
          <div class="field">
            <label for="news-q">{{ t('news.search') }}</label>
            <input id="news-q" v-model="query" class="input" type="search" autocomplete="off" />
          </div>
          <div class="field">
            <label for="news-topic">{{ t('news.topic') }}</label>
            <select id="news-topic" v-model="topic" class="input">
              <option value="">{{ t('news.allTopics') }}</option>
              <option v-for="item in TOPICS" :key="item" :value="item">
                {{ t(`topics.${item}`) }}
              </option>
            </select>
          </div>
          <div class="field">
            <label for="news-make">{{ t('news.make') }}</label>
            <select id="news-make" v-model="make" class="input">
              <option value="">{{ t('news.allMakes') }}</option>
              <option v-for="item in MAKES" :key="item.slug" :value="item.slug">
                {{ item.name }}
              </option>
            </select>
          </div>
          <div class="field">
            <label for="news-lang">{{ t('news.language') }}</label>
            <select id="news-lang" v-model="language" class="input">
              <option value="">{{ t('news.allLanguages') }}</option>
              <option value="pl">{{ t('lang.pl') }}</option>
              <option value="en">{{ t('lang.en') }}</option>
            </select>
          </div>
          <div v-if="locale !== 'en'" class="field">
            <label for="news-order">{{ t('news.order') }}</label>
            <select id="news-order" v-model="order" class="input">
              <option value="reader">{{ t('news.orderReader') }}</option>
              <option value="newest">{{ t('news.orderNewest') }}</option>
            </select>
          </div>
          <div class="check">
            <input
              id="news-mine"
              v-model="onlyMine"
              type="checkbox"
              :disabled="followed.length === 0"
            />
            <label for="news-mine">{{ t('news.onlyMine', { count: followed.length }) }}</label>
          </div>
        </form>

        <details class="follow panel">
          <summary>{{ t('news.follow') }}</summary>
          <p class="muted">{{ t('news.followHint') }}</p>
          <ul class="follow-list">
            <li v-for="item in MAKES" :key="item.slug">
              <MakePlate
                :slug="item.slug"
                :label="item.name"
                :pressed="followed.includes(item.slug)"
                small
                @toggle="toggleFollow(item.slug)"
              />
            </li>
          </ul>
        </details>
      </section>

      <section id="headlines" class="page-stack">
        <h2 class="sr-only">{{ t('sections.headlines') }}</h2>
        <p class="count" role="status">
          {{
            filtering || full
              ? t('news.count', { shown: shown.length, total })
              : t('news.countFirst', { shown: shown.length, total })
          }}
        </p>

        <p v-if="full && filtered.length === 0" class="empty">{{ t('news.empty') }}</p>

        <template v-for="group in days" :key="group.key">
          <div v-if="group.other" class="lang-divider">
            <span class="lang-badge" aria-hidden="true">EN</span>
            <p>
              <strong>{{ t('news.englishTitle') }}</strong>
              {{ t('news.englishText') }}
            </p>
          </div>
          <section class="day" :aria-labelledby="`day-${group.key}`">
            <h3 :id="`day-${group.key}`" class="day-heading">
              {{ formatDate(group.day, locale) }}
              <span v-if="readerOrder && group.lang !== 'pl'" class="day-lang">{{
                t('lang.en')
              }}</span>
            </h3>
            <div class="day-list">
              <NewsRow v-for="item in group.items" :key="item.id" :item="item" />
            </div>
          </section>
        </template>

        <PaginationBar
          id="news-pager"
          :label="t('pager.label', { list: t('sections.headlines') })"
          :total="total"
          :page="pager.page.value"
          :size="pager.size.value"
          :pages="pager.pages.value"
          :from="pager.from.value"
          :to="pager.to.value"
          @update:page="pager.setPage"
          @update:size="pager.setSize"
        />
      </section>

      <SourceNote
        :sources="t('news.sourceLine', { feeds: first?.feedsOk ?? 0 })"
        :updated="first?.generatedAt"
      >
        <NuxtLinkLocale to="sources">{{ t('news.whichSources') }}</NuxtLinkLocale>
      </SourceNote>
      <NextSteps current="news" />
    </PageShell>
  </div>
</template>

<style scoped>
.filters {
  display: grid;
  gap: 1rem;
  padding: 1.1rem 1.25rem;
}

@media (min-width: 820px) {
  .filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: end;
  }
  .check {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1180px) {
  .filters {
    grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr));
  }
  .filters > .field:first-child {
    grid-column: 1 / -1;
  }
}

.slider-title {
  font-size: 1.3rem;
}

.topic-card {
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 0.9rem;
  height: 100%;
  padding: 1.1rem 1.2rem 1.2rem;
  border-top: 4px solid var(--signal);
}

.topic-recall {
  border-top-color: var(--recall-solid);
}

.topic-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
}

.topic-name {
  font:
    800 1.15rem/1.2 var(--font-display),
    sans-serif;
}

.topic-count {
  font:
    800 1.6rem/1 var(--font-display),
    sans-serif;
}

.topic-items {
  display: grid;
  align-content: start;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.topic-items li {
  display: grid;
  gap: 0.15rem;
}

.topic-items a {
  text-decoration: none;
  font-weight: 600;
  line-height: 1.35;
}

.topic-items a:hover {
  text-decoration: underline;
}

.topic-source {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.82rem;
  color: var(--ink-soft);
}

.topic-btn {
  justify-self: start;
  min-height: 40px;
  font-size: 0.9rem;
}

.follow {
  padding: 1rem;
}

.follow summary {
  font-weight: 600;
  min-height: 32px;
}

.follow-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

.follow summary:hover {
  color: var(--ink-soft);
}

.count {
  font-weight: 600;
}

.day {
  display: grid;
  gap: 0.75rem;
}

.day-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.25rem 0.75rem;
  font-size: 1.3rem;
}

.day-lang {
  font:
    600 0.9rem/1 var(--font-text),
    sans-serif;
  color: var(--ink-soft);
}

.day-list {
  display: grid;
  padding: 0.25rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line-soft);
  border-radius: 12px;
  box-shadow: var(--shadow-card);
}

.day-list > * {
  padding: 1rem 0;
}

.day-list > * + * {
  border-top: 1px solid var(--line-soft);
}

@media (min-width: 820px) {
  .day-list {
    grid-template-columns: 1fr 1fr;
    column-gap: 2.5rem;
  }
  .day-list > * + * {
    border-top: 0;
  }
  .day-list > :nth-child(n + 3) {
    border-top: 1px solid var(--line-soft);
  }
}
</style>
