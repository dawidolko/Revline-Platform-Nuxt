<!--
  The news feed: every headline from the last two weeks, filtered by the makes
  the reader follows, by topic, by language and by a search word. The first
  forty headlines are prerendered; the filters work on the full snapshot,
  which the browser loads from /data/news.json. Followed makes are kept in
  localStorage, and the filter state can come from the address (?topic=ev).
-->
<script setup lang="ts">
import { PHOTOS } from '#shared/photos';

import { MAKES, TOPICS } from '#shared/taxonomy';
import type { NewsSnapshot } from '#shared/types';

definePageMeta({ layout: 'wide' });

const { t, locale } = useI18n();
const route = useRoute();
const { data: first } = await useFetch('/api/news', { key: 'news' });
const { data: full } = useSnapshot<NewsSnapshot>('news.json');
const { state: followed } = useStoredState<string[]>('revline.makes', () => []);

const topic = ref('');
const make = ref('');
const language = ref('');
const query = ref('');
const onlyMine = ref(false);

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

const items = computed(() => full.value?.items ?? first.value?.items ?? []);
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

watch([topic, make, language, query, onlyMine], pager.reset);

const days = computed(() => {
  const groups: { day: string; items: typeof shown.value }[] = [];
  for (const item of shown.value) {
    const day = dayKey(item.published);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
});

function toggleFollow(slug: string) {
  followed.value = followed.value.includes(slug)
    ? followed.value.filter((m) => m !== slug)
    : [...followed.value, slug].sort();
}

useSeo(() => ({ title: t('news.title'), description: t('news.description') }));
</script>

<template>
  <div>
    <PageBanner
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

        <section
          v-for="group in days"
          :key="group.day"
          class="day"
          :aria-labelledby="`day-${group.day}`"
        >
          <h3 :id="`day-${group.day}`" class="day-heading">{{ formatDate(group.day, locale) }}</h3>
          <div class="day-list">
            <NewsRow v-for="item in group.items" :key="item.id" :item="item" />
          </div>
        </section>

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
  padding: 1rem;
}

@media (min-width: 820px) {
  .filters {
    grid-template-columns: 2fr 1fr 1fr 1fr;
    align-items: end;
  }
  .check {
    grid-column: 1 / -1;
  }
}

.follow {
  padding: 1rem;
}

.follow summary {
  font-weight: 600;
  cursor: pointer;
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

.count {
  font-weight: 600;
}

.day {
  display: grid;
  gap: 1.25rem;
}

.day-heading {
  font-size: 1.6rem;
  padding-bottom: 0.35rem;
  border-bottom: 3px solid var(--ink);
}

.day-list {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 820px) {
  .day-list {
    grid-template-columns: 1fr 1fr;
    gap: 1.75rem 2.5rem;
  }
}
</style>
