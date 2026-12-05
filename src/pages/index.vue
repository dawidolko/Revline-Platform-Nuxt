<!--
  The front page: a photo hero with live figures, the newest recalls in a
  ticker, a live panel, then the magazine cover (lead story, next stories and
  the recalls column), headlines by make, the garage and launch calendar
  teasers, the reader's makes, three topic lists, how it works, a short FAQ, a
  support card and a closing call to action. The head carries WebSite, Person,
  WebApplication and an FAQPage built from the same visible questions.
-->
<script setup lang="ts">
import { AUTHOR_NAME, AUTHOR_URL, SITE_NAME, SITE_URL } from '~/config/site';
import { PHOTOS } from '#shared/photos';
import {
  EU_RECALL_HOSTS as EU_HOSTS,
  SAFETY_GATE_FALLBACK as EU_FALLBACK,
  safeHref,
} from '#shared/safe-url';

definePageMeta({ layout: 'wide' });

const { t, locale } = useI18n();
const localePath = useLocalePath();
const { data } = await useFetch('/api/home', {
  key: `home-${locale.value}`,
  query: { lang: locale.value },
});
const { state: followed } = useStoredState<string[]>('revline.makes', () => []);

const FAQ = [1, 2, 3, 4, 5];
const AUTHOR = {
  '@type': 'Person',
  '@id': `${AUTHOR_URL}/#person`,
  name: AUTHOR_NAME,
  url: AUTHOR_URL,
  jobTitle: 'Fullstack / AI Developer',
  sameAs: ['https://github.com/dawidolko'],
};

useSeo(() => ({
  title: t('home.metaTitle'),
  description: t('home.description'),
  jsonLd: [
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: `${SITE_URL}${locale.value === 'en' ? '/en/' : '/'}`,
      inLanguage: locale.value === 'en' ? 'en-GB' : 'pl-PL',
      description: t('home.description'),
      publisher: { '@id': AUTHOR['@id'] },
    },
    AUTHOR,
    {
      '@type': 'WebApplication',
      name: SITE_NAME,
      url: `${SITE_URL}${locale.value === 'en' ? '/en/' : '/'}`,
      applicationCategory: 'NewsApplication',
      operatingSystem: 'Any',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'PLN' },
      author: { '@id': AUTHOR['@id'] },
    },
    {
      '@type': 'FAQPage',
      inLanguage: locale.value === 'en' ? 'en-GB' : 'pl-PL',
      mainEntity: FAQ.map((n) => ({
        '@type': 'Question',
        name: t(`home.faq.q${n}`),
        acceptedAnswer: { '@type': 'Answer', text: t(`home.faq.a${n}`) },
      })),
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
    <HomeHero
      :stats="data.stats"
      :feeds-ok="data.feedsOk"
      :feeds-total="data.feedsTotal"
      :generated-at="data.generatedAt"
      :eu-total="data.eu.total"
      :us-total="data.us.total"
    />
    <RecallTicker :items="data.recallTicker" />
    <LivePanel
      :stats="data.stats"
      :feeds="data.feeds"
      :generated-at="data.generatedAt"
      :eu="data.eu"
      :us="data.us"
    />

    <section class="section wrap" aria-labelledby="cover-title">
      <div class="section-head">
        <h2 id="cover-title">{{ t('home.cover') }}</h2>
      </div>
      <div class="cover">
        <div class="cover-news">
          <div v-if="data.lead" class="cover-lead">
            <NewsRow :item="data.lead" big :heading-level="3" />
          </div>
          <div class="cover-stories">
            <NewsRow v-for="item in data.stories" :key="item.id" :item="item" :heading-level="3" />
          </div>
          <p class="more-link">
            <NuxtLink :to="localePath('news')" class="btn">{{ t('home.allNews') }}</NuxtLink>
          </p>
        </div>

        <aside class="cover-recalls" aria-labelledby="home-recalls">
          <h3 id="home-recalls" class="recalls-heading">
            <AppIcon name="triangle" :size="26" />
            {{ t('home.recalls') }}
          </h3>
          <ol class="recall-list">
            <li v-for="recall in data.recalls" :key="recall.id">
              <p class="recall-mini-meta">
                <span>{{ recall.source === 'eu' ? 'EU Safety Gate' : 'NHTSA (USA)' }}</span>
                <time :datetime="recall.date">{{ formatShortDate(recall.date, locale) }}</time>
                <span v-if="recallText(recall, locale).lang !== locale" class="lang-badge"
                  >EN<span class="sr-only">, {{ t('lang.en') }}</span></span
                >
              </p>
              <h4 class="recall-mini-title">
                <a
                  rel="noopener noreferrer"
                  :href="safeHref(recall.url, EU_FALLBACK, { hosts: EU_HOSTS })"
                  >{{ recallTitle(recall) }}</a
                >
              </h4>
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
    </section>

    <MakeNews :makes="data.stats.topNewsMakes" />

    <PhotoSplit
      :photo="PHOTOS.garageTeaser.name"
      :position="PHOTOS.garageTeaser.position"
      title-id="garage-teaser"
      reverse
    >
      <h2 id="garage-teaser">{{ t('home.garageTeaser.title') }}</h2>
      <p>{{ t('home.garageTeaser.text') }}</p>
      <ul class="ticks">
        <li>{{ t('home.garageTeaser.tick1') }}</li>
        <li>{{ t('home.garageTeaser.tick2') }}</li>
        <li>{{ t('home.garageTeaser.tick3') }}</li>
      </ul>
      <NuxtLink :to="localePath('garage')" class="btn btn-signal">{{
        t('home.garageTeaser.cta')
      }}</NuxtLink>
    </PhotoSplit>

    <PhotoSplit
      :photo="PHOTOS.calendarTeaser.name"
      :position="PHOTOS.calendarTeaser.position"
      title-id="calendar-teaser"
    >
      <h2 id="calendar-teaser">{{ t('home.calendarTeaser.title') }}</h2>
      <p>{{ t('home.calendarTeaser.text') }}</p>
      <ul v-if="data.upcoming.length" class="launch-list">
        <li v-for="item in data.upcoming" :key="item.id">
          <time class="time" :datetime="item.launchDate">{{
            item.launchDate!.length === 10
              ? formatDate(item.launchDate!, locale)
              : formatMonth(item.launchDate!, locale)
          }}</time>
          <a
            rel="noopener noreferrer"
            :href="safeHref(item.url, '#', { allowHttp: true })"
            :lang="item.lang !== locale ? item.lang : undefined"
            >{{ item.title }}</a
          >
          <span v-if="item.lang !== locale" class="lang-badge"
            >{{ item.lang.toUpperCase()
            }}<span class="sr-only">, {{ t(`lang.${item.lang}`) }}</span></span
          >
        </li>
      </ul>
      <p v-else class="muted">{{ t('home.calendarTeaser.none') }}</p>
      <NuxtLink :to="localePath('calendar')" class="btn">{{
        t('home.calendarTeaser.cta')
      }}</NuxtLink>
    </PhotoSplit>

    <section class="section section-alt" aria-labelledby="home-mine">
      <div class="wrap mine">
        <h2 id="home-mine">{{ t('home.mine') }}</h2>
        <p v-if="followed.length" class="mine-plates">
          <MakePlate
            v-for="make in followed"
            :key="make"
            :slug="make"
            :label="makeName(make)"
            :to="localePath({ name: 'makes-make', params: { make } })"
          />
        </p>
        <p v-else class="muted">{{ t('home.mineEmpty') }}</p>
        <p>
          <NuxtLink :to="localePath('news')">{{ t('home.mineEdit') }}</NuxtLink>
        </p>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="topics-title">
      <div class="section-head">
        <h2 id="topics-title">{{ t('home.topics') }}</h2>
      </div>
      <div class="topics">
        <section
          v-for="[topic, items] in topicLists"
          :key="topic"
          :aria-labelledby="`topic-${topic}`"
        >
          <h3 :id="`topic-${topic}`" class="topic-heading">{{ t(`topics.${topic}`) }}</h3>
          <div class="topic-list">
            <NewsRow v-for="item in items" :key="item.id" :item="item" :heading-level="4" />
          </div>
          <p>
            <NuxtLink :to="{ path: localePath('news'), query: { topic } }">{{
              t('home.moreTopic', { topic: t(`topics.${topic}`).toLowerCase() })
            }}</NuxtLink>
          </p>
        </section>
      </div>
    </section>

    <section class="section section-alt" aria-labelledby="how-title">
      <div class="wrap">
        <div class="section-head">
          <h2 id="how-title">{{ t('home.how.title') }}</h2>
        </div>
        <ol class="steps">
          <li v-for="step in 3" :key="step" class="card step">
            <span class="step-number" aria-hidden="true">{{ step }}</span>
            <h3>{{ t(`home.how.step${step}Title`) }}</h3>
            <p>{{ t(`home.how.step${step}Text`) }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="faq-title">
      <div class="section-head">
        <h2 id="faq-title">{{ t('home.faq.title') }}</h2>
      </div>
      <div class="faq">
        <details v-for="n in FAQ" :key="n" class="card faq-item">
          <summary>{{ t(`home.faq.q${n}`) }}</summary>
          <p>{{ t(`home.faq.a${n}`) }}</p>
        </details>
      </div>
    </section>

    <section class="section section-alt" aria-labelledby="support-title">
      <div class="wrap">
        <div class="card support-card">
          <div class="support-text">
            <h2 id="support-title">{{ t('home.support.title') }}</h2>
            <p>{{ t('home.support.text') }}</p>
          </div>
          <SupportLinks buttons />
        </div>
      </div>
    </section>

    <section class="closing on-photo" aria-labelledby="closing-title">
      <ResponsivePicture
        class="closing-photo"
        :name="PHOTOS.closing.name"
        :position="PHOTOS.closing.position"
      />
      <div class="closing-scrim" aria-hidden="true" />
      <div class="wrap closing-body">
        <h2 id="closing-title">{{ t('home.cta.title') }}</h2>
        <p>{{ t('home.cta.text') }}</p>
        <p class="closing-actions">
          <NuxtLink :to="localePath('garage')" class="btn btn-signal">{{
            t('home.checkCar')
          }}</NuxtLink>
          <NuxtLink :to="localePath('recalls')" class="btn btn-light">{{
            t('home.allRecalls')
          }}</NuxtLink>
        </p>
      </div>
    </section>

    <div class="wrap note">
      <SourceNote :sources="t('home.sources', { feeds: data.feedsOk })" :updated="data.generatedAt">
        {{
          t('home.recallSources', {
            eu: data.eu.lastReport ?? '',
            us: formatDate(data.us.sourceUpdated, locale),
          })
        }}
      </SourceNote>
    </div>
  </div>
</template>

<style scoped>
.home {
  display: block;
}

.note {
  padding: 1.5rem 1rem 2rem;
}

.ticks {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ticks li {
  padding-left: 1.5rem;
  border-left: 4px solid var(--signal);
  padding-left: 0.75rem;
}

.launch-list {
  display: grid;
  gap: 0.75rem;
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}

.launch-list li {
  display: grid;
  gap: 0.1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--line);
}

.launch-list a {
  font-weight: 600;
}

.steps {
  display: grid;
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 820px) {
  .steps {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.step {
  display: grid;
  gap: 0.6rem;
  align-content: start;
  padding: 1.5rem;
}

.step-number {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 50%;
  background: var(--signal);
  color: var(--signal-ink);
  font:
    800 1.2rem/1 var(--font-display),
    sans-serif;
}

.faq {
  display: grid;
  gap: 0.75rem;
  max-width: 62rem;
}

.faq-item {
  padding: 0;
}

.faq-item summary {
  min-height: 44px;
  padding: 0.9rem 1.1rem;
  font-weight: 600;
  cursor: pointer;
}

.faq-item p {
  padding: 0 1.1rem 1.1rem;
  color: var(--ink-soft);
}

.support-card {
  display: grid;
  gap: 1.25rem;
  padding: 1.75rem;
  border-left: 6px solid var(--signal);
}

@media (min-width: 820px) {
  .support-card {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
  }
}

.support-text {
  display: grid;
  gap: 0.5rem;
}

.closing {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: #0d0f12;
  color: #fff;
}

.closing-photo {
  position: absolute;
  inset: 0;
  z-index: -2;
}

.closing-scrim {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(90deg, rgb(13 15 18 / 0.92), rgb(13 15 18 / 0.75));
}

.closing-body {
  display: grid;
  gap: 1rem;
  justify-items: start;
  padding-top: 4rem;
  padding-bottom: 4rem;
}

.closing-body h2 {
  color: #fff;
  max-width: 22ch;
}

.closing-body p {
  max-width: 56ch;
  color: #e6e9ec;
}

.closing-actions {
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
  gap: 1.25rem;
  align-content: start;
}

.cover-lead {
  padding: 1.5rem 0 1.5rem 1.5rem;
  border-left: 6px solid var(--signal);
}

.cover-stories {
  display: grid;
  gap: 0 2rem;
}

.cover-stories > * {
  padding: 1.1rem 0;
  border-top: 1px solid var(--line);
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
  border-radius: 0 0 12px 12px;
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
  gap: 0.6rem;
  margin: 1rem 0 1.25rem;
  padding: 0;
  list-style: none;
}

.recall-list li {
  display: grid;
  gap: 0.3rem;
  padding: 0.8rem 0.9rem;
  background: var(--surface);
  border-radius: 8px;
  box-shadow: var(--shadow-card);
}

.recall-mini-meta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--recall);
}

.recall-mini-title {
  font:
    800 1.02rem/1.25 var(--font-display),
    sans-serif;
  overflow-wrap: anywhere;
}

.recall-mini-title a {
  text-decoration: none;
}

.recall-mini-title a:hover {
  text-decoration: underline;
}

.recall-mini-text {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  font-size: 0.92rem;
  color: var(--ink-soft);
}

.more-link {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.mine {
  display: grid;
  gap: 0.9rem;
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
  padding-bottom: 0.4rem;
  border-bottom: 4px solid var(--signal);
}

.topic-list {
  display: grid;
  gap: 1.25rem;
}
</style>
