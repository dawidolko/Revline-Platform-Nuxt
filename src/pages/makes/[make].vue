<!--
  One make: its headlines from the last two weeks and its recalls from both
  registries, with a switch to follow the make in the news feed.
-->
<script setup lang="ts">
import { SITE_URL } from '~/config/site';

const { t, locale } = useI18n();
const route = useRoute();
const localePath = useLocalePath();
const slug = computed(() => String(route.params.make ?? ''));
const { data, error } = await useFetch(() => `/api/make/${slug.value}`, {
  key: `make-${slug.value}`,
});
if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Not found', fatal: true });
}
const { state: followed } = useStoredState<string[]>('revline.makes', () => []);
const following = computed(() => followed.value.includes(slug.value));

function toggle() {
  followed.value = following.value
    ? followed.value.filter((m) => m !== slug.value)
    : [...followed.value, slug.value].sort();
}

useSeo(() => ({
  title: t('make.title', { make: data.value?.make.name ?? '' }),
  description: t('make.description', { make: data.value?.make.name ?? '' }),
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
  <div v-if="data" class="page-stack">
    <header class="page-head make-head">
      <MakePlate :label="data.make.name" />
      <h1>{{ t('make.title', { make: data.make.name }) }}</h1>
      <p>
        <button
          type="button"
          class="btn"
          :aria-pressed="following ? 'true' : 'false'"
          @click="toggle"
        >
          {{ t('make.follow') }}
        </button>
      </p>
    </header>

    <div class="make-cols">
      <section aria-labelledby="make-news" class="make-col">
        <h2 id="make-news">{{ t('make.news', data.newsTotal) }}</h2>
        <p v-if="data.news.length === 0" class="empty">{{ t('make.noNews') }}</p>
        <NewsRow v-for="item in data.news" :key="item.id" :item="item" show-date />
        <p v-if="data.newsTotal > data.news.length">
          <NuxtLink :to="{ path: localePath('news'), query: { make: data.make.slug } }">{{
            t('make.allNews')
          }}</NuxtLink>
        </p>
      </section>
      <section aria-labelledby="make-recalls" class="make-col">
        <h2 id="make-recalls">{{ t('make.recalls', data.recallsTotal) }}</h2>
        <p v-if="data.recalls.length === 0" class="empty">{{ t('make.noRecalls') }}</p>
        <RecallCard
          v-for="recall in data.recalls"
          :key="`${recall.source}-${recall.id}`"
          :recall="recall"
        />
        <p v-if="data.recallsTotal > data.recalls.length">
          <NuxtLink :to="{ path: localePath('recalls'), query: { make: data.make.slug } }">{{
            t('make.allRecalls')
          }}</NuxtLink>
        </p>
      </section>
    </div>

    <SourceNote :sources="t('make.source')" :updated="data.generatedAt" />
  </div>
</template>

<style scoped>
.make-head {
  justify-items: start;
}

.make-cols {
  display: grid;
  gap: 2.5rem;
}

@media (min-width: 1080px) {
  .make-cols {
    grid-template-columns: 1fr 1fr;
  }
}

.make-col {
  display: grid;
  gap: 1.25rem;
  align-content: start;
}
</style>
