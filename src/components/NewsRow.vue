<!--
  One headline: the title linking to the article at its publisher, the lead
  only where the publisher's terms allow it, the publisher, the time and the
  makes it mentions as small plates. A headline in the other language carries
  its own lang attribute so screen readers pronounce it correctly.
-->
<script setup lang="ts">
import { safeHref } from '#shared/safe-url';
import type { NewsItem } from '#shared/types';

const props = defineProps<{
  item: NewsItem;
  big?: boolean;
  showDate?: boolean;
  headingLevel?: 2 | 3 | 4;
}>();
const { t, locale } = useI18n();
const localePath = useLocalePath();
const otherLang = computed(() => (props.item.lang !== locale.value ? props.item.lang : undefined));
const heading = computed(() => `h${props.headingLevel ?? 3}`);
</script>

<template>
  <article class="news-row" :class="{ 'news-big': big, 'news-other': otherLang }">
    <p class="news-meta">
      <span class="news-source">{{ feedName(item.source) }}</span>
      <time :datetime="item.published" class="news-time">
        <template v-if="showDate">{{ formatShortDate(item.published, locale) }}, </template
        >{{ formatTime(item.published, locale) }}
      </time>
      <span v-if="otherLang" class="lang-badge"
        >{{ item.lang.toUpperCase()
        }}<span class="sr-only">, {{ t(`lang.${item.lang}`) }}</span></span
      >
      <span v-if="item.topics.includes('recall')" class="news-recall">{{
        t('topics.recall')
      }}</span>
    </p>
    <component :is="heading" class="news-title" :lang="otherLang">
      <a
        rel="noopener noreferrer"
        :href="safeHref(item.url, '#', { allowHttp: true })"
        :hreflang="item.lang"
        >{{ item.title }}</a
      >
    </component>
    <p v-if="item.lead" class="news-lead" :lang="otherLang">{{ item.lead }}</p>
    <p v-if="item.makes.length" class="news-makes">
      <span class="sr-only">{{ t('news.makes') }}:</span>
      <MakePlate
        v-for="make in item.makes.slice(0, 4)"
        :key="make"
        :slug="make"
        :label="makeName(make)"
        :to="localePath({ name: 'makes-make', params: { make } })"
        small
      />
    </p>
  </article>
</template>

<style scoped>
.news-row {
  display: grid;
  gap: 0.4rem;
  align-content: start;
}

.news-title {
  font-family: var(--font-text), sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
  line-height: 1.25;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.news-title a {
  text-decoration: none;
  background-image: linear-gradient(var(--signal), var(--signal));
  background-size: 0% 3px;
  background-position: 0 100%;
  background-repeat: no-repeat;
  transition: background-size 200ms ease;
}

.news-title a:hover,
.news-title a:focus-visible {
  background-size: 100% 3px;
}

.news-big .news-title {
  font-family: var(--font-display), sans-serif;
  font-weight: 800;
  font-size: clamp(1.9rem, 4.2vw, 3.1rem);
  line-height: 1.05;
  letter-spacing: -0.02em;
}

.news-big .news-lead {
  font-size: 1.15rem;
  max-width: 60ch;
}

.news-lead {
  color: var(--ink-soft);
  max-width: 68ch;
}

.news-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 0.75rem;
  align-items: center;
  font-size: 0.88rem;
  color: var(--ink-soft);
}

.news-source {
  font-weight: 700;
  color: var(--ink);
}

.news-time {
  font-variant-numeric: tabular-nums;
}

.news-recall {
  color: var(--recall);
  font-weight: 600;
}

.news-makes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 0.2rem;
}
</style>
