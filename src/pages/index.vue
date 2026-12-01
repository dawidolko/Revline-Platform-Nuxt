<!--
  The front page, laid out like a magazine cover: the issue line, the lead
  story set large with the next stories under it, the newest recalls in a red
  column beside them, the reader's makes, and three short topic lists.
-->
<script setup lang="ts">
import { SITE_NAME, SITE_URL } from '~/config/site';
import {
  EU_RECALL_HOSTS as EU_HOSTS,
  SAFETY_GATE_FALLBACK as EU_FALLBACK,
  safeHref,
} from '#shared/safe-url';

const { t, locale } = useI18n();
const localePath = useLocalePath();
const { data } = await useFetch('/api/home', { key: 'home' });
const { state: followed } = useStoredState<string[]>('revline.makes', () => []);

useSeo(() => ({
  title: `${SITE_NAME}: ${t('home.title')}`,
  description: t('home.description'),
  jsonLd: [
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      inLanguage: ['pl-PL', 'en-GB'],
      description: t('home.description'),
    },
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: `${SITE_URL}${locale.value === 'en' ? '/en/' : '/'}`,
      applicationCategory: 'NewsApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
      author: { '@type': 'Person', name: 'Dawid Olko', url: 'https://dawidolko.pl' },
    },
  ],
}));

const topicLists = computed(() =>
  data.value
    ? ([
        ['ev', data.value.topics.ev],
        ['motorsport', data.value.topics.motorsport],
        ['launch', data.value.topics.launch],
      ] as const)
    : [],
);
</script>

<template>
  <div v-if="data" class="home">
    <h1 class="issue">
      {{ t('home.h1') }},
      <time :datetime="data.generatedAt">{{ formatDate(data.generatedAt, locale) }}</time>
    </h1>

    <div class="cover">
      <section class="cover-news" aria-labelledby="lead-story">
        <div v-if="data.lead" id="lead-story" class="cover-lead">
          <NewsRow :item="data.lead" big :heading-level="2" />
        </div>
        <div class="cover-stories">
          <NewsRow v-for="item in data.stories" :key="item.id" :item="item" />
        </div>
        <p class="more-link">
          <NuxtLink :to="localePath('news')" class="btn">{{ t('home.allNews') }}</NuxtLink>
        </p>
      </section>

      <aside class="cover-recalls" aria-labelledby="home-recalls">
        <h2 id="home-recalls" class="recalls-heading">
          <AppIcon name="triangle" :size="30" />
          {{ t('home.recalls') }}
        </h2>
        <ol class="recall-list">
          <li v-for="recall in data.recalls" :key="recall.id">
            <p class="recall-mini-meta">
              <span>{{ recall.source === 'eu' ? 'EU Safety Gate' : 'NHTSA' }}</span>
              <time class="time" :datetime="recall.date">{{
                formatShortDate(recall.date, locale)
              }}</time>
            </p>
            <h3 class="recall-mini-title">
              <a
                rel="noopener noreferrer"
                :href="safeHref(recall.url, EU_FALLBACK, { hosts: EU_HOSTS })"
                >{{ recallTitle(recall) }}</a
              >
            </h3>
            <p
              class="recall-mini-text"
              :lang="
                recallText(recall, locale).lang !== locale
                  ? recallText(recall, locale).lang
                  : undefined
              "
            >
              {{ recallText(recall, locale).text.hazard.split('. ')[0] }}.
            </p>
          </li>
        </ol>
        <p class="more-link">
          <NuxtLink :to="localePath('recalls')" class="btn">{{ t('home.allRecalls') }}</NuxtLink>
          <NuxtLink :to="localePath('garage')" class="btn">{{ t('home.checkCar') }}</NuxtLink>
        </p>
      </aside>
    </div>

    <section class="mine" aria-labelledby="home-mine">
      <h2 id="home-mine">{{ t('home.mine') }}</h2>
      <p v-if="followed.length" class="mine-plates">
        <MakePlate
          v-for="make in followed"
          :key="make"
          :label="makeName(make)"
          :to="localePath({ name: 'makes-make', params: { make } })"
        />
      </p>
      <p v-else class="muted">{{ t('home.mineEmpty') }}</p>
      <p>
        <NuxtLink :to="localePath('news')">{{ t('home.mineEdit') }}</NuxtLink>
      </p>
    </section>

    <div class="topics">
      <section
        v-for="[topic, items] in topicLists"
        :key="topic"
        :aria-labelledby="`topic-${topic}`"
      >
        <h2 :id="`topic-${topic}`" class="topic-heading">{{ t(`topics.${topic}`) }}</h2>
        <div class="topic-list">
          <NewsRow v-for="item in items" :key="item.id" :item="item" />
        </div>
        <p>
          <NuxtLink :to="{ path: localePath('news'), query: { topic } }">{{
            t('home.moreTopic', { topic: t(`topics.${topic}`).toLowerCase() })
          }}</NuxtLink>
        </p>
      </section>
    </div>

    <SourceNote :sources="t('home.sources', { feeds: data.feedsOk })" :updated="data.generatedAt">
      {{
        t('home.recallSources', {
          eu: data.eu.lastReport ?? '',
          us: formatDate(data.us.sourceUpdated, locale),
        })
      }}
    </SourceNote>
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: 3rem;
}

.issue {
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--ink-soft);
  border-bottom: 1px solid var(--line);
  padding-bottom: 0.6rem;
}

.cover {
  display: grid;
  gap: 2.5rem;
}

@media (min-width: 1080px) {
  .cover {
    grid-template-columns: minmax(0, 2.1fr) minmax(0, 1fr);
  }
}

.cover-news {
  display: grid;
  gap: 2rem;
  align-content: start;
}

.cover-lead {
  padding-bottom: 1.75rem;
  border-bottom: 6px solid var(--ink);
}

.cover-stories {
  display: grid;
  gap: 1.5rem 2rem;
}

@media (min-width: 600px) {
  .cover-stories {
    grid-template-columns: 1fr 1fr;
  }
}

.cover-recalls {
  align-self: start;
  padding: 1.25rem;
  background: var(--recall-wash);
  border-top: 6px solid var(--recall-solid);
}

.recalls-heading {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--recall);
  --triangle-mark: var(--recall-wash);
}

.recall-list {
  display: grid;
  gap: 1.1rem;
  margin: 1.25rem 0;
  padding: 0;
  list-style: none;
}

.recall-list li {
  display: grid;
  gap: 0.2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--line);
}

.recall-mini-meta {
  display: flex;
  gap: 0.75rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--recall);
}

.recall-mini-title {
  font-size: 1.3rem;
}

.recall-mini-title a {
  text-decoration: none;
}

.recall-mini-title a:hover {
  text-decoration: underline;
}

.recall-mini-text {
  font-size: 0.95rem;
}

.more-link {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.mine {
  display: grid;
  gap: 0.9rem;
  padding: 1.5rem 0;
  border-top: 3px solid var(--ink);
  border-bottom: 3px solid var(--ink);
}

.mine-plates {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.topics {
  display: grid;
  gap: 2.5rem;
}

@media (min-width: 820px) {
  .topics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.topics section {
  display: grid;
  gap: 1rem;
  align-content: start;
}

.topic-heading {
  font-style: italic;
  padding-bottom: 0.4rem;
  border-bottom: 4px solid var(--signal);
}

.topic-list {
  display: grid;
  gap: 1.25rem;
}
</style>
