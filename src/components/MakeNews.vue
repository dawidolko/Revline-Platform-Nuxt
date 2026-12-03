<!--
  Headlines grouped by make, as a slider: a card for each of the ten makes
  with the most headlines in the current snapshot, with a road photograph,
  the make's plate, the count and the two newest headlines (in the reader's
  language first), each linking to its publisher.
-->
<script setup lang="ts">
import type { HomeStats } from '#shared/stats';
import { photoFor } from '#shared/photos';
import { safeHref } from '#shared/safe-url';

defineProps<{ makes: HomeStats['topNewsMakes'] }>();
const { t, locale } = useI18n();
const localePath = useLocalePath();
</script>

<template>
  <section v-if="makes.length" class="section" aria-labelledby="by-make-title">
    <div class="wrap">
      <AppCarousel :label="t('home.byMake.title')" :autoplay="7000" width="min(84%, 21rem)">
        <template #head>
          <div class="section-head">
            <h2 id="by-make-title">{{ t('home.byMake.title') }}</h2>
            <p class="muted">{{ t('home.byMake.intro') }}</p>
          </div>
        </template>
        <li v-for="make in makes" :key="make.slug" class="card make-card">
          <div class="make-card-photo" aria-hidden="true">
            <ResponsivePicture
              :name="photoFor(make.slug).name"
              :position="photoFor(make.slug).position"
              sizes="336px"
            />
          </div>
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
              <span class="muted"
                >{{ feedName(item.source) }}
                <span v-if="item.lang !== locale" class="lang-badge"
                  >{{ item.lang.toUpperCase()
                  }}<span class="sr-only">, {{ t(`lang.${item.lang}`) }}</span></span
                ></span
              >
            </li>
          </ul>
        </li>
      </AppCarousel>
    </div>
  </section>
</template>

<style scoped>
.section-head {
  margin-bottom: 0;
}

.make-card {
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 1rem;
  height: 100%;
  padding: 0 0 1.25rem;
  overflow: hidden;
}

.make-card-photo {
  height: 7.5rem;
  background: var(--asphalt);
}

.make-card-head,
.make-card-items {
  padding-inline: 1.25rem;
}

.make-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-top: -2.4rem;
  position: relative;
}

.make-card-count {
  padding: 0.3rem 0.6rem;
  border-radius: 6px;
  background: var(--surface);
  font:
    800 0.95rem/1 var(--font-display),
    sans-serif;
}

.make-card-items {
  display: grid;
  align-content: start;
  gap: 0.9rem;
  margin: 0;
  list-style: none;
}

.make-card-items li {
  display: grid;
  gap: 0.2rem;
}

.make-card-items li + li {
  padding-top: 0.9rem;
  border-top: 1px solid var(--line-soft);
}

.make-card-items a {
  text-decoration: none;
  font-weight: 600;
  line-height: 1.35;
}

.make-card-items a:hover {
  text-decoration: underline;
}

.make-card-items .muted {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}
</style>
