<!--
  Headlines grouped by make: a card for each of the six makes with the most
  headlines in the current snapshot, showing the make's logo and plate, the
  count and the two newest headlines, each linking to its publisher.
-->
<script setup lang="ts">
import type { HomeStats } from '#shared/stats';
import { safeHref } from '#shared/safe-url';

defineProps<{ makes: HomeStats['topNewsMakes'] }>();
const { t, locale } = useI18n();
const localePath = useLocalePath();
</script>

<template>
  <section v-if="makes.length" class="section" aria-labelledby="by-make-title">
    <div class="wrap">
      <div class="section-head">
        <h2 id="by-make-title">{{ t('home.byMake.title') }}</h2>
        <p class="muted">{{ t('home.byMake.intro') }}</p>
      </div>
      <ul class="make-cards">
        <li v-for="make in makes" :key="make.slug" class="card make-card">
          <div class="make-card-head">
            <MakePlate
              :slug="make.slug"
              :label="makeName(make.slug)"
              :to="localePath({ name: 'makes-make', params: { make: make.slug } })"
            />
            <p class="make-card-count">{{ t('home.byMake.count', make.count) }}</p>
          </div>
          <ul class="make-card-items">
            <li v-for="item in make.items" :key="item.id">
              <a
                rel="noopener noreferrer"
                :href="safeHref(item.url, '#', { allowHttp: true })"
                :lang="item.lang !== locale ? item.lang : undefined"
                >{{ item.title }}</a
              >
              <span class="muted">{{ feedName(item.source) }}</span>
            </li>
          </ul>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.make-cards {
  display: grid;
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 600px) {
  .make-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  .make-cards {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.make-card {
  display: grid;
  gap: 1rem;
  align-content: start;
  padding: 1.25rem;
}

.make-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
}

.make-card-count {
  font:
    800 1.1rem/1 'Sora',
    sans-serif;
}

.make-card-items {
  display: grid;
  gap: 0.9rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.make-card-items li {
  display: grid;
  gap: 0.15rem;
}

.make-card-items a {
  font-weight: 600;
  line-height: 1.35;
}

.make-card-items .muted {
  font-size: 0.88rem;
}
</style>
