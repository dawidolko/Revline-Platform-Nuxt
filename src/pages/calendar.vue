<!--
  The launch calendar: premieres whose day or month a headline announces, in
  date order from today, then the reveals and launches the feeds reported in
  the last two weeks. Dates are read from the headlines, so each entry links
  to the article that announced it.
-->
<script setup lang="ts">
const { t, locale } = useI18n();
const { data } = await useFetch('/api/calendar', { key: 'calendar' });

function tileDay(date: string) {
  return date.length === 10 ? String(Number(date.slice(8, 10))) : '';
}

function tileMonth(date: string) {
  return new Intl.DateTimeFormat(locale.value === 'en' ? 'en-GB' : 'pl-PL', {
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date.slice(0, 7)}-15T12:00:00Z`));
}

useSeo(() => ({ title: t('calendar.title'), description: t('calendar.description') }));
</script>

<template>
  <div v-if="data" class="page-stack">
    <header class="page-head">
      <h1>{{ t('calendar.title') }}</h1>
      <p class="lede">{{ t('calendar.intro') }}</p>
    </header>

    <section aria-labelledby="cal-upcoming" class="cal-section">
      <h2 id="cal-upcoming">{{ t('calendar.upcoming') }}</h2>
      <p v-if="data.upcoming.length === 0" class="empty">{{ t('calendar.none') }}</p>
      <ol class="cal-list">
        <li v-for="item in data.upcoming" :key="item.id" class="cal-entry">
          <p
            class="tile"
            :aria-label="
              item.launchDate!.length === 10
                ? formatDate(item.launchDate!, locale)
                : formatMonth(item.launchDate!, locale)
            "
          >
            <span class="tile-month" aria-hidden="true">{{ tileMonth(item.launchDate!) }}</span>
            <span class="tile-day display" aria-hidden="true">{{
              tileDay(item.launchDate!) || '…'
            }}</span>
          </p>
          <NewsRow :item="item" show-date />
        </li>
      </ol>
    </section>

    <section aria-labelledby="cal-recent" class="cal-section">
      <h2 id="cal-recent">{{ t('calendar.recent') }}</h2>
      <div class="recent-list">
        <NewsRow v-for="item in data.recent" :key="item.id" :item="item" show-date />
      </div>
    </section>

    <SourceNote :sources="t('calendar.source')" :updated="data.generatedAt" />
  </div>
</template>

<style scoped>
.cal-section {
  display: grid;
  gap: 1.25rem;
}

.cal-list {
  display: grid;
  gap: 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.cal-entry {
  display: grid;
  grid-template-columns: 5rem 1fr;
  gap: 1.25rem;
  align-items: start;
}

.tile {
  display: grid;
  justify-items: center;
  border: 2px solid var(--ink);
  border-radius: 4px;
  overflow: hidden;
  background: var(--surface);
}

.tile-month {
  width: 100%;
  text-align: center;
  background: var(--signal);
  color: var(--signal-ink);
  font-weight: 600;
  padding: 0.15rem 0;
}

.tile-day {
  font-size: 2.4rem;
  padding: 0.2rem 0 0.35rem;
}

.recent-list {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 820px) {
  .recent-list {
    grid-template-columns: 1fr 1fr;
    gap: 1.75rem 2.5rem;
  }
}
</style>
