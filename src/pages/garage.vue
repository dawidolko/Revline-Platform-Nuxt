<!--
  The garage: the reader saves their cars (make, model, model year) in this
  browser, with no account, and sees the recalls from both snapshots that
  match each car. NHTSA matches are certain for the model year; Safety Gate
  matches are possible and need the VIN check at a dealer. For US-market
  models the full NHTSA history can be checked live: the NHTSA Recalls API
  answers the browser directly, with no key. The page opens with a photo hero
  and three widgets (recalls for the cars, the next services, news for their
  makes); a car can carry a service date, kept in the browser like the car.
-->
<script setup lang="ts">
import { MAKES, MAKE_BY_SLUG } from '#shared/taxonomy';
import { PHOTOS } from '#shared/photos';
import { safeHref } from '#shared/safe-url';
import type { NewsSnapshot } from '#shared/types';
import type { GarageCar } from '#shared/match';

interface LiveRecall {
  NHTSACampaignNumber: string;
  Component: string;
  Summary: string;
  ReportReceivedDate: string;
}

definePageMeta({ layout: 'wide' });

const { t, locale } = useI18n();
const {
  cars,
  ready,
  matches,
  loaded,
  addCar,
  setService,
  removeCar,
  markSeen,
  loadRecalls,
  eu,
  us,
} = useGarage();
const news = useSnapshot<NewsSnapshot>('news.json', { auto: false });
const facts = computed(() => [
  { label: t('facts.cars'), value: cars.value.length },
  {
    label: t('facts.recalls'),
    value: loaded.value ? Object.values(matches.value).flat().length : '–',
  },
]);

const sections = computed(() => [
  { id: 'add', label: t('sections.add') },
  { id: 'cars', label: t('sections.cars') },
]);
const expanded = ref<Record<string, boolean>>({});
const serviceDates = ref<Record<string, string>>({});
const thisYear = new Date().getFullYear();

const make = ref('');
const model = ref('');
const year = ref<number | null>(null);
const service = ref('');
const error = ref('');
const message = ref('');
const live = ref<Record<string, { state: 'loading' | 'done' | 'failed'; items: LiveRecall[] }>>({});

onMounted(async () => {
  await Promise.all([loadRecalls(), news.load()]);
  markSeen();
});

const totalMatches = computed(
  () => new Set(Object.values(matches.value).flatMap((list) => list.map((m) => m.recall.id))).size,
);
const latestMatch = computed(
  () =>
    Object.values(matches.value)
      .flat()
      .sort((a, b) => b.recall.date.localeCompare(a.recall.date))[0],
);

function daysUntil(date: string): number {
  const today = new Date().toISOString().slice(0, 10);
  return Math.round(
    (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000,
  );
}

const services = computed(() =>
  cars.value
    .filter((car) => car.service)
    .map((car) => ({ car, days: daysUntil(car.service as string) }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 3),
);

function serviceText(days: number): string {
  if (days === 0) return t('garage.hero.serviceToday');
  return days > 0
    ? t('garage.hero.serviceIn', { n: days })
    : t('garage.hero.serviceOverdue', { n: -days });
}

const myNews = computed(() => {
  const makes = new Set(cars.value.map((car) => car.make));
  return (news.data.value?.items ?? [])
    .filter((item) => item.makes.some((m) => makes.has(m)))
    .slice(0, 3);
});

function saveService(car: GarageCar) {
  const value = serviceDates.value[car.id] || undefined;
  setService(car.id, value);
  message.value = value
    ? t('garage.serviceSaved', { car: carLabel(car) })
    : t('garage.serviceCleared', { car: carLabel(car) });
}

function clearService(car: GarageCar) {
  serviceDates.value = { ...serviceDates.value, [car.id]: '' };
  saveService(car);
}

watch(
  cars,
  (list) => {
    for (const car of list) {
      if (!(car.id in serviceDates.value)) serviceDates.value[car.id] = car.service ?? '';
    }
  },
  { immediate: true, deep: true },
);

watch(
  () => Object.values(matches.value).flat().length,
  () => {
    if (loaded.value) markSeen();
  },
);

const modelOptions = computed(() => {
  if (!make.value) return [];
  const names = new Set<string>();
  for (const recall of [...(eu.data.value?.items ?? []), ...(us.data.value?.items ?? [])]) {
    if (!recall.makes.includes(make.value)) continue;
    for (const entry of recall.models) {
      if (recall.source === 'us' && entry.make !== make.value) continue;
      for (const name of entry.name.split(/\s*,\s*/))
        if (name.length < 30) names.add(modelLabel({ name }));
    }
  }
  return [...names].sort().slice(0, 300);
});

const previewLabel = computed(() => {
  const parts = [make.value ? makeName(make.value) : '', model.value.trim(), year.value || '']
    .filter(Boolean)
    .join(' ');
  return parts || t('garage.previewEmpty');
});

function submit() {
  error.value = '';
  const name = model.value.trim();
  if (!make.value) error.value = t('garage.errorMake');
  else if (name.length < 1) error.value = t('garage.errorModel');
  else if (!year.value || year.value < 1950 || year.value > thisYear + 1) {
    error.value = t('garage.errorYear', { max: thisYear + 1 });
  }
  if (error.value) return;
  addCar({
    make: make.value,
    model: name,
    year: Number(year.value),
    service: service.value || undefined,
  });
  message.value = t('garage.added', {
    car: `${MAKE_BY_SLUG[make.value]?.name} ${name} ${year.value}`,
  });
  model.value = '';
  year.value = null;
  service.value = '';
}

function remove(car: GarageCar) {
  removeCar(car.id);
  message.value = t('garage.removed', { car: carLabel(car) });
}

function carLabel(car: GarageCar) {
  return `${makeName(car.make)} ${car.model} ${car.year}`;
}

async function checkLive(car: GarageCar) {
  live.value = { ...live.value, [car.id]: { state: 'loading', items: [] } };
  const params = new URLSearchParams({
    make: makeName(car.make),
    model: car.model,
    modelYear: String(car.year),
  });
  try {
    const answer = await $fetch<{ results: LiveRecall[] }>(
      `https://api.nhtsa.gov/recalls/recallsByVehicle?${params}`,
    );
    live.value = { ...live.value, [car.id]: { state: 'done', items: answer.results ?? [] } };
  } catch {
    live.value = { ...live.value, [car.id]: { state: 'failed', items: [] } };
  }
}

function liveDate(value: string) {
  const [day, month, yearPart] = value.split('/');
  return day && month && yearPart ? formatDate(`${yearPart}-${month}-${day}`, locale.value) : value;
}

const trail = useTrail(() => [{ name: t('nav.garage'), to: '/garage/' }]);
useSeo(() => ({
  title: t('garage.metaTitle'),
  description: t('garage.description'),
  breadcrumbs: trail.value,
}));
</script>

<template>
  <div>
    <PageBanner
      :crumbs="trail"
      :figures="facts"
      :photo="PHOTOS.garage.name"
      :position="PHOTOS.garage.position"
      :kicker="t('garage.hero.kicker')"
      :title="t('garage.title')"
      :lede="t('garage.hero.lede')"
    >
      <p>
        <a href="#add" class="btn btn-signal">{{
          cars.length ? t('garage.hero.ctaMore') : t('garage.hero.cta')
        }}</a>
      </p>
      <ul class="widgets" :aria-label="t('garage.hero.widgets')">
        <li class="widget">
          <h2>{{ t('garage.hero.recallsTitle') }}</h2>
          <p v-if="!cars.length" class="widget-text">{{ t('garage.hero.recallsEmpty') }}</p>
          <p v-else-if="!loaded" class="widget-text" role="status">
            {{ t('garage.hero.recallsLoading') }}
          </p>
          <template v-else>
            <p class="widget-value"><OdoValue :value="totalMatches" /></p>
            <p class="widget-text">{{ t('garage.hero.recallsCount', totalMatches) }}</p>
            <p v-if="latestMatch" class="widget-text">
              <time :datetime="latestMatch.recall.date">{{
                formatShortDate(latestMatch.recall.date, locale)
              }}</time>
              {{ recallTitle(latestMatch.recall) }}
            </p>
          </template>
        </li>
        <li class="widget">
          <h2>{{ t('garage.hero.serviceTitle') }}</h2>
          <p v-if="!services.length" class="widget-text">{{ t('garage.hero.serviceEmpty') }}</p>
          <ul v-else class="widget-list">
            <li v-for="entry in services" :key="entry.car.id">
              <span>{{ carLabel(entry.car) }}</span>
              <strong :class="{ 'is-due': entry.days <= 14 }">{{ serviceText(entry.days) }}</strong>
            </li>
          </ul>
        </li>
        <li class="widget">
          <h2>{{ t('garage.hero.newsTitle') }}</h2>
          <p v-if="!cars.length" class="widget-text">{{ t('garage.hero.newsEmpty') }}</p>
          <p v-else-if="news.data.value && !myNews.length" class="widget-text">
            {{ t('garage.hero.newsNone') }}
          </p>
          <ul v-else class="widget-list">
            <li v-for="item in myNews" :key="item.id">
              <a
                rel="noopener noreferrer"
                :href="safeHref(item.url, '#', { allowHttp: true })"
                :lang="item.lang !== locale ? item.lang : undefined"
                >{{ item.title }}</a
              >
            </li>
          </ul>
        </li>
      </ul>
    </PageBanner>
    <PageShell :sections="sections">
      <section id="add" class="page-stack">
        <p class="empty no-js-note">{{ t('garage.noscript') }}</p>

        <form class="add panel" novalidate @submit.prevent="submit">
          <h2 class="add-title">{{ t('garage.addTitle') }}</h2>
          <div class="add-fields">
            <div class="field field-make">
              <label for="car-make">{{ t('garage.make') }}</label>
              <select
                id="car-make"
                v-model="make"
                class="input"
                :aria-invalid="error === t('garage.errorMake') ? 'true' : undefined"
                aria-describedby="car-error"
              >
                <option value="">{{ t('garage.chooseMake') }}</option>
                <option v-for="item in MAKES" :key="item.slug" :value="item.slug">
                  {{ item.name }}
                </option>
              </select>
            </div>
            <div class="field field-model">
              <label for="car-model">{{ t('garage.model') }}</label>
              <input
                id="car-model"
                v-model="model"
                class="input"
                list="car-models"
                autocomplete="off"
                aria-describedby="car-model-hint car-error"
              />
              <datalist id="car-models">
                <option v-for="name in modelOptions" :key="name" :value="name" />
              </datalist>
            </div>
            <div class="field field-year">
              <label for="car-year">{{ t('garage.year') }}</label>
              <input
                id="car-year"
                v-model.number="year"
                class="input"
                type="number"
                inputmode="numeric"
                min="1950"
                :max="thisYear + 1"
                aria-describedby="car-error"
              />
            </div>
            <div class="field field-service">
              <label for="car-service">{{ t('garage.service') }}</label>
              <input id="car-service" v-model="service" class="input" type="date" />
            </div>
          </div>
          <div class="add-notes">
            <p id="car-model-hint" class="hint muted">{{ t('garage.modelHint') }}</p>
            <p id="car-error" class="form-error" role="alert">{{ error }}</p>
          </div>
          <div class="add-side">
            <p class="add-preview-label muted" aria-hidden="true">{{ t('garage.preview') }}</p>
            <div class="add-preview" aria-hidden="true">
              <MakePlate :slug="make || undefined" :label="previewLabel" band="PL" />
            </div>
            <button type="submit" class="btn btn-signal add-submit">{{ t('garage.add') }}</button>
          </div>
        </form>
      </section>

      <section id="cars" class="page-stack">
        <h2 class="sr-only">{{ t('sections.cars') }}</h2>
        <p class="sr-only" role="status">{{ message }}</p>

        <p v-if="ready && cars.length === 0" class="empty">{{ t('garage.empty') }}</p>
        <p
          v-if="cars.length && !loaded && !eu.failed.value && !us.failed.value"
          class="muted"
          role="status"
        >
          {{ t('garage.loading') }}
        </p>
        <p v-if="eu.failed.value || us.failed.value" class="empty" role="alert">
          {{ t('garage.loadFailed') }}
        </p>

        <section v-for="car in cars" :key="car.id" class="car" :aria-labelledby="`car-${car.id}`">
          <div class="car-head">
            <MakePlate
              :slug="car.make"
              :label="`${makeName(car.make)} ${car.model} ${car.year}`"
              band="EU"
            />
            <h2 :id="`car-${car.id}`" class="car-title">{{ carLabel(car) }}</h2>
            <button type="button" class="btn" @click="remove(car)">
              {{ t('garage.remove') }}<span class="sr-only">: {{ carLabel(car) }}</span>
            </button>
          </div>

          <template v-if="loaded">
            <p class="car-count">{{ t('garage.matches', matches[car.id]?.length ?? 0) }}</p>
            <div class="car-recalls">
              <RecallCard
                v-for="entry in expanded[car.id]
                  ? matches[car.id]
                  : (matches[car.id] ?? []).slice(0, 4)"
                :key="`${entry.recall.source}-${entry.recall.id}`"
                :recall="entry.recall"
                :match="entry.kind"
                :heading-level="3"
              />
            </div>
          </template>

          <div class="service">
            <label :for="`service-${car.id}`">{{ t('garage.service') }}</label>
            <input
              :id="`service-${car.id}`"
              v-model="serviceDates[car.id]"
              class="input"
              type="date"
            />
            <button type="button" class="btn" @click="saveService(car)">
              {{ t('garage.serviceSave') }}<span class="sr-only">: {{ carLabel(car) }}</span>
            </button>
            <button v-if="car.service" type="button" class="btn" @click="clearService(car)">
              {{ t('garage.serviceClear') }}<span class="sr-only">: {{ carLabel(car) }}</span>
            </button>
          </div>

          <div class="live">
            <p class="muted">{{ t('garage.liveHint') }}</p>
            <button
              type="button"
              class="btn"
              :disabled="live[car.id]?.state === 'loading'"
              @click="checkLive(car)"
            >
              {{ t('garage.live') }}<span class="sr-only">: {{ carLabel(car) }}</span>
            </button>
            <div role="status" class="live-result">
              <p v-if="live[car.id]?.state === 'loading'">{{ t('garage.liveLoading') }}</p>
              <p v-else-if="live[car.id]?.state === 'failed'">{{ t('garage.liveFailed') }}</p>
              <template v-else-if="live[car.id]?.state === 'done'">
                <p class="car-count">
                  {{ t('garage.liveCount', live[car.id]?.items.length ?? 0) }}
                </p>
                <ul class="live-list">
                  <li v-for="item in live[car.id]?.items" :key="item.NHTSACampaignNumber">
                    <a
                      rel="noopener noreferrer"
                      :href="`https://www.nhtsa.gov/recalls?nhtsaId=${encodeURIComponent(item.NHTSACampaignNumber)}`"
                      >{{ item.NHTSACampaignNumber }}</a
                    >
                    <span class="muted"> {{ liveDate(item.ReportReceivedDate) }}</span>
                    <p lang="en">{{ item.Component }}: {{ item.Summary }}</p>
                  </li>
                </ul>
              </template>
            </div>
          </div>
        </section>
      </section>

      <SourceNote
        :sources="'EU Safety Gate, NHTSA'"
        :max-age-hours="36"
        :updated="us.data.value?.generatedAt"
      >
        {{ t('garage.privacy') }}
      </SourceNote>
      <NextSteps current="garage" />
    </PageShell>
  </div>
</template>

<style scoped>
.add {
  display: grid;
  grid-template-areas: 'title' 'fields' 'notes' 'side';
  gap: 1rem;
  padding: 1.25rem;
  container-type: inline-size;
}

.add-title {
  grid-area: title;
  font-size: 1.5rem;
}

.add-fields {
  grid-area: fields;
  display: grid;
  gap: 1rem;
  min-width: 0;
}

.add-notes {
  grid-area: notes;
  display: grid;
  gap: 0.5rem;
}

.add-side {
  grid-area: side;
}

@container (min-width: 30rem) {
  .add-fields {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 820px) {
  .add {
    grid-template-columns: minmax(0, 1fr) 15.5rem;
    grid-template-areas: 'title title' 'fields side' 'notes notes';
    gap: 1rem 1.5rem;
    padding: 1.5rem;
  }
  .add-side {
    align-self: end;
  }
}

.add-side {
  display: grid;
  align-content: end;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: var(--radius-card);
  background: var(--asphalt) var(--grain);
  color: var(--on-asphalt);
}

.add-preview-label {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--on-asphalt-soft);
}

.add-preview {
  display: flex;
  min-width: 0;
  overflow: hidden;
}

.add-preview :deep(.plate) {
  max-width: 100%;
}

.add-preview :deep(.plate-text) {
  overflow: hidden;
  text-overflow: ellipsis;
}

.add-submit {
  width: 100%;
}

.hint {
  font-size: 0.9rem;
}

.form-error {
  color: var(--recall);
  font-weight: 600;
}

.form-error:empty {
  display: none;
}

.car {
  display: grid;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 6px solid var(--ink);
  border-image: repeating-linear-gradient(115deg, var(--tread) 0 5px, transparent 5px 11px) 6;
}

.car-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.car-title {
  font-size: 1.8rem;
  flex: 1;
  min-width: 12rem;
}

.car-count {
  font-weight: 600;
}

.car-recalls {
  display: grid;
  gap: 1rem;
}

.live {
  display: grid;
  gap: 0.6rem;
  justify-items: start;
  padding: 1rem;
  background: var(--surface);
  border-left: 6px solid var(--line);
}

.live-list {
  display: grid;
  gap: 0.75rem;
  margin: 0.5rem 0 0;
  padding: 0;
  list-style: none;
}

.widgets {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (min-width: 820px) {
  .widgets {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.widget {
  display: grid;
  gap: 0.4rem;
  align-content: start;
  padding: 0.9rem 1rem;
  border-top: 3px solid #f5c518;
  border-radius: 0 0 var(--radius-card) var(--radius-card);
  background: rgb(18 20 23 / 0.9) var(--grain);
  color: #fff;
}

.widget h2 {
  font:
    600 0.9rem/1.2 var(--font-text),
    sans-serif;
  letter-spacing: 0;
  color: #d3d8dd;
}

.widget-value {
  font:
    800 2rem/1 var(--font-display),
    sans-serif;
}

.widget-text {
  font-size: 0.92rem;
  color: #d3d8dd;
}

.widget-list {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.92rem;
}

.widget-list li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.25rem 0.75rem;
}

.widget-list a {
  color: #fff;
}

.is-due {
  color: #f5c518;
}

.service {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem 0.75rem;
}

.service label {
  font-weight: 600;
}

.service .input {
  width: 11.5rem;
}
</style>
