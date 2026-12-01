<!--
  The garage: the reader saves their cars (make, model, model year) in this
  browser, with no account, and sees the recalls from both snapshots that
  match each car. NHTSA matches are certain for the model year; Safety Gate
  matches are possible and need the VIN check at a dealer. For US-market
  models the full NHTSA history can be checked live: the NHTSA Recalls API
  answers the browser directly, with no key.
-->
<script setup lang="ts">
import { MAKES, MAKE_BY_SLUG } from '#shared/taxonomy';
import type { GarageCar } from '#shared/match';

interface LiveRecall {
  NHTSACampaignNumber: string;
  Component: string;
  Summary: string;
  ReportReceivedDate: string;
}

const { t, locale } = useI18n();
const { cars, ready, matches, loaded, addCar, removeCar, markSeen, loadRecalls, eu, us } =
  useGarage();
const thisYear = new Date().getFullYear();

const make = ref('');
const model = ref('');
const year = ref<number | null>(null);
const error = ref('');
const message = ref('');
const live = ref<Record<string, { state: 'loading' | 'done' | 'failed'; items: LiveRecall[] }>>({});

onMounted(async () => {
  await loadRecalls();
  markSeen();
});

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

function submit() {
  error.value = '';
  const name = model.value.trim();
  if (!make.value) error.value = t('garage.errorMake');
  else if (name.length < 1) error.value = t('garage.errorModel');
  else if (!year.value || year.value < 1950 || year.value > thisYear + 1) {
    error.value = t('garage.errorYear', { max: thisYear + 1 });
  }
  if (error.value) return;
  addCar({ make: make.value, model: name, year: Number(year.value) });
  message.value = t('garage.added', {
    car: `${MAKE_BY_SLUG[make.value]?.name} ${name} ${year.value}`,
  });
  model.value = '';
  year.value = null;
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

useSeo(() => ({ title: t('garage.title'), description: t('garage.description') }));
</script>

<template>
  <div class="page-stack">
    <header class="page-head">
      <h1>{{ t('garage.title') }}</h1>
      <p class="lede">{{ t('garage.intro') }}</p>
    </header>

    <noscript
      ><p class="empty">{{ t('garage.noscript') }}</p></noscript
    >

    <form class="add panel" novalidate @submit.prevent="submit">
      <h2 class="add-title">{{ t('garage.addTitle') }}</h2>
      <div class="add-fields">
        <div class="field">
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
        <div class="field">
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
          <p id="car-model-hint" class="hint muted">{{ t('garage.modelHint') }}</p>
        </div>
        <div class="field">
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
        <div class="add-submit">
          <button type="submit" class="btn btn-signal">{{ t('garage.add') }}</button>
        </div>
      </div>
      <p id="car-error" class="form-error" role="alert">{{ error }}</p>
    </form>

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
        <MakePlate :label="`${makeName(car.make)} ${car.model} ${car.year}`" band="EU" />
        <h2 :id="`car-${car.id}`" class="car-title">{{ carLabel(car) }}</h2>
        <button type="button" class="btn" @click="remove(car)">
          {{ t('garage.remove') }}<span class="sr-only">: {{ carLabel(car) }}</span>
        </button>
      </div>

      <template v-if="loaded">
        <p class="car-count">{{ t('garage.matches', matches[car.id]?.length ?? 0) }}</p>
        <div class="car-recalls">
          <RecallCard
            v-for="entry in matches[car.id]"
            :key="`${entry.recall.source}-${entry.recall.id}`"
            :recall="entry.recall"
            :match="entry.kind"
            :heading-level="3"
          />
        </div>
      </template>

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
            <p class="car-count">{{ t('garage.liveCount', live[car.id]?.items.length ?? 0) }}</p>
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

    <SourceNote
      :sources="'EU Safety Gate, NHTSA'"
      :max-age-hours="36"
      :updated="us.data.value?.generatedAt"
    >
      {{ t('garage.privacy') }}
    </SourceNote>
  </div>
</template>

<style scoped>
.add {
  display: grid;
  gap: 1rem;
  padding: 1.25rem;
}

.add-title {
  font-size: 1.6rem;
}

.add-fields {
  display: grid;
  gap: 1rem;
}

@media (min-width: 820px) {
  .add-fields {
    grid-template-columns: 1fr 1.4fr 0.7fr auto;
    align-items: start;
  }
  .add-submit {
    padding-top: 1.85rem;
  }
}

.hint {
  font-size: 0.9rem;
}

.form-error {
  color: var(--recall);
  font-weight: 600;
  min-height: 1.5em;
}

.car {
  display: grid;
  gap: 1rem;
  padding-top: 1.5rem;
  border-top: 6px solid var(--ink);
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
</style>
