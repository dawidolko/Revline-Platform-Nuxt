<!--
  Every make Revline follows, as a wall of number plates, each with how many
  headlines and recalls it has in the current snapshots.
-->
<script setup lang="ts">
import { PHOTOS } from '#shared/photos';

definePageMeta({ layout: 'wide' });

const { t, locale } = useI18n();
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
    .slice(0, 12),
);
const filtered = computed(() => {
  const words = filter.value.trim().toLowerCase();
  return (data.value?.makes ?? []).filter((make) => make.name.toLowerCase().includes(words));
});
const facts = computed(() => {
  const makes = data.value?.makes ?? [];
  return [
    { label: t('facts.makes'), value: makes.length },
    { label: t('facts.withNews'), value: makes.filter((make) => make.news > 0).length },
    {
      label: t('facts.recalls'),
      value: formatNumber(
        makes.reduce((sum, make) => sum + make.recalls, 0),
        locale.value,
      ),
    },
  ];
});
const total = computed(() => filtered.value.length);
const pager = usePagination(total, '', 25);
const shown = computed(() => pager.slice(filtered.value));
watch(filter, pager.reset);
const trail = useTrail(() => [{ name: t('nav.makes'), to: '/makes/' }]);
useSeo(() => ({
  title: t('makes.metaTitle'),
  description: t('makes.description'),
  breadcrumbs: trail.value,
}));
</script>

<template>
  <div v-if="data">
    <PageBanner
      :crumbs="trail"
      :figures="facts"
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
        <AppCarousel :label="t('makes.popular')" width="min(80%, 17rem)">
          <template #head>
            <h2 id="popular-title">{{ t('makes.popular') }}</h2>
            <p class="muted">{{ t('makes.popularIntro') }}</p>
          </template>
          <li v-for="make in popular" :key="make.slug">
            <MakeCard
              :slug="make.slug"
              :name="make.name"
              :to="localePath({ name: 'makes-make', params: { make: make.slug } })"
              :lines="[t('makes.news', make.news), t('makes.recalls', make.recalls)]"
            />
          </li>
        </AppCarousel>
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
  gap: 0.5rem;
  justify-items: start;
  padding: 0.9rem 1rem;
  background: var(--surface);
  border: 1px solid var(--line-soft);
  border-radius: 10px;
}

.make-counts {
  font-size: 0.92rem;
}
</style>
