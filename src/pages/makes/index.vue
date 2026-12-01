<!--
  Every make Revline follows, as a wall of number plates, each with how many
  headlines and recalls it has in the current snapshots.
-->
<script setup lang="ts">
import { PHOTOS } from '#shared/photos';

definePageMeta({ layout: 'wide' });

const { t } = useI18n();
const localePath = useLocalePath();
const { data } = await useFetch('/api/makes', { key: 'makes' });
const filter = ref('');

const sections = computed(() => [
  { id: 'popular', label: t('sections.popular') },
  { id: 'all', label: t('sections.all') },
]);
const popular = computed(() =>
  [...(data.value?.makes ?? [])]
    .sort((a, b) => b.news + b.recalls - (a.news + a.recalls))
    .slice(0, 6),
);
const filtered = computed(() => {
  const words = filter.value.trim().toLowerCase();
  return (data.value?.makes ?? []).filter((make) => make.name.toLowerCase().includes(words));
});
const total = computed(() => filtered.value.length);
const pager = usePagination(total, '', 25);
const shown = computed(() => pager.slice(filtered.value));
watch(filter, pager.reset);
useSeo(() => ({ title: t('makes.title'), description: t('makes.description') }));
</script>

<template>
  <div v-if="data">
    <PageBanner
      :photo="PHOTOS.makes.name"
      :position="PHOTOS.makes.position"
      :kicker="t('banner.makes')"
      :title="t('makes.title')"
      :lede="t('makes.intro')"
      :source="t('makes.source')"
      :updated="data.generatedAt"
    />
    <PageShell :sections="sections">
      <section id="popular" class="page-stack" aria-labelledby="popular-title">
        <h2 id="popular-title">{{ t('makes.popular') }}</h2>
        <p class="muted">{{ t('makes.popularIntro') }}</p>
        <ul class="popular-grid">
          <li v-for="make in popular" :key="make.slug" v-reveal class="card popular-card">
            <MakePlate
              :slug="make.slug"
              :label="make.name"
              :to="localePath({ name: 'makes-make', params: { make: make.slug } })"
            />
            <p class="make-counts muted">
              {{ t('makes.news', make.news) }}, {{ t('makes.recalls', make.recalls) }}
            </p>
          </li>
        </ul>
      </section>

      <section id="all" class="page-stack" aria-labelledby="all-title">
        <h2 id="all-title">{{ t('makes.all') }}</h2>
        <div class="field filter-field">
          <label for="make-filter">{{ t('makes.filter') }}</label>
          <input id="make-filter" v-model="filter" class="input" type="search" autocomplete="off" />
        </div>
        <ul class="make-wall">
          <li v-for="make in shown" :key="make.slug">
            <MakePlate
              :slug="make.slug"
              :label="make.name"
              :to="localePath({ name: 'makes-make', params: { make: make.slug } })"
            />
            <p class="make-counts muted">
              {{ t('makes.news', make.news) }}, {{ t('makes.recalls', make.recalls) }}
            </p>
          </li>
        </ul>
        <PaginationBar
          id="makes-pager"
          :label="t('pager.label', { list: t('makes.all') })"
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
      <SourceNote :sources="t('makes.source')" :updated="data.generatedAt" />
      <NextSteps current="makes" />
    </PageShell>
  </div>
</template>

<style scoped>
.popular-grid {
  display: grid;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .popular-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .popular-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.popular-card {
  display: grid;
  gap: 0.5rem;
  justify-items: start;
  padding: 1.25rem;
}

.filter-field {
  max-width: 24rem;
}

.make-wall {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
  gap: 1.5rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.make-wall li {
  display: grid;
  gap: 0.4rem;
  justify-items: start;
}

.make-counts {
  font-size: 0.92rem;
}
</style>
