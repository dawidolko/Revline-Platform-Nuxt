<!--
  The pagination control under a long list: "showing x to y of n", a page-size
  choice (10, 25 or 50), previous and next buttons and numbered pages with the
  current one marked by aria-current. Every control is at least 44 px high and
  keyboard operable. The state itself lives in usePagination, which keeps it
  in the address.
-->
<script setup lang="ts">
import { PAGE_SIZES } from '~/composables/usePagination';

const props = defineProps<{
  total: number;
  page: number;
  size: number;
  pages: number;
  from: number;
  to: number;
  label: string;
  id: string;
}>();
const emit = defineEmits<{ 'update:page': [number]; 'update:size': [number] }>();
const { t } = useI18n();

const numbers = computed(() => {
  const out: (number | null)[] = [];
  for (let n = 1; n <= props.pages; n += 1) {
    if (n === 1 || n === props.pages || Math.abs(n - props.page) <= 1) out.push(n);
    else if (out[out.length - 1] !== null) out.push(null);
  }
  return out;
});
</script>

<template>
  <nav v-if="total > PAGE_SIZES[0]" class="pager" :aria-label="label">
    <p class="pager-info" role="status">
      {{ t('pager.showing', { from, to, total }) }}
    </p>
    <div class="pager-size">
      <label :for="`${id}-size`">{{ t('pager.perPage') }}</label>
      <select
        :id="`${id}-size`"
        class="input"
        :value="size"
        @change="emit('update:size', Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="option in PAGE_SIZES" :key="option" :value="option">{{ option }}</option>
      </select>
    </div>
    <ul class="pager-list">
      <li>
        <button
          type="button"
          class="btn pager-btn"
          :disabled="page <= 1"
          @click="emit('update:page', page - 1)"
        >
          {{ t('pager.previous') }}
        </button>
      </li>
      <template v-for="(entry, index) in numbers" :key="`${entry}-${index}`">
        <li v-if="entry === null" class="pager-gap" aria-hidden="true">...</li>
        <li v-else>
          <button
            type="button"
            class="btn pager-btn pager-number"
            :class="{ 'is-current': entry === page }"
            :aria-current="entry === page ? 'page' : undefined"
            :aria-label="t('pager.goTo', { n: entry })"
            @click="emit('update:page', entry)"
          >
            {{ entry }}
          </button>
        </li>
      </template>
      <li>
        <button
          type="button"
          class="btn pager-btn"
          :disabled="page >= pages"
          @click="emit('update:page', page + 1)"
        >
          {{ t('pager.next') }}
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.pager {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.25rem;
  padding: 1rem 0;
  border-top: 3px solid var(--ink);
}

.pager-info {
  font-weight: 600;
}

.pager-size {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.pager-size .input {
  width: auto;
}

.pager-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pager-gap {
  align-self: center;
  padding: 0 0.2rem;
  color: var(--ink-soft);
}

.pager-btn {
  min-width: 44px;
  justify-content: center;
}

.pager-number.is-current {
  background: var(--ink);
  color: var(--bg);
}
</style>
