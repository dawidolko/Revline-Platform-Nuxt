<!--
  Every make Revline follows, as a wall of number plates, each with how many
  headlines and recalls it has in the current snapshots.
-->
<script setup lang="ts">
const { t } = useI18n();
const localePath = useLocalePath();
const { data } = await useFetch('/api/makes', { key: 'makes' });
useSeo(() => ({ title: t('makes.title'), description: t('makes.description') }));
</script>

<template>
  <div v-if="data" class="page-stack">
    <header class="page-head">
      <h1>{{ t('makes.title') }}</h1>
      <p class="lede">{{ t('makes.intro') }}</p>
    </header>
    <ul class="make-wall">
      <li v-for="make in data.makes" :key="make.slug">
        <MakePlate
          :label="make.name"
          :to="localePath({ name: 'makes-make', params: { make: make.slug } })"
        />
        <p class="make-counts muted">
          {{ t('makes.news', make.news) }}, {{ t('makes.recalls', make.recalls) }}
        </p>
      </li>
    </ul>
    <SourceNote :sources="t('makes.source')" :updated="data.generatedAt" />
  </div>
</template>

<style scoped>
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
