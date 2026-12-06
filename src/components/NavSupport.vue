<!--
  The support entry of the masthead: a heart pill before the language switch
  that opens a small panel with GitHub Sponsors and Buy Coffee. A mouse opens
  it after a short hover, keyboard focus and a click or tap open it too;
  Escape, a click elsewhere or focus leaving it close it, and Escape returns
  focus to the pill. From 1000 to 1199 px the pill shows only the heart;
  below 1000 px, where the navigation folds into the drawer, it is hidden.
  With the `menu` prop it renders instead the section that ends the drawer:
  the same two options as full-width buttons.
-->
<script setup lang="ts">
import { COFFEE_URL, SPONSORS_URL } from '~/config/site';

defineProps<{ menu?: boolean }>();
const { t } = useI18n();

const options = computed(() => [
  {
    key: 'sponsors',
    href: SPONSORS_URL,
    name: 'GitHub Sponsors',
    note: t('navSupport.sponsorsNote'),
  },
  { key: 'coffee', href: COFFEE_URL, name: 'Buy Coffee', note: t('navSupport.coffeeNote') },
]);

const HEART =
  'M7.66 14.92h-.01l-.02-.01A22 22 0 0 1 3.9 12.33C2.05 10.73 0 8.35 0 5.5 0 2.84 2.09 1 4.25 1 5.8 1 7.15 1.8 8 3.02 8.85 1.8 10.2 1 11.75 1 13.91 1 16 2.84 16 5.5c0 2.85-2.04 5.23-3.89 6.82a22 22 0 0 1-3.74 2.6l-.02.01a.75.75 0 0 1-.69 0Z';
const GITHUB =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8Z';
const CUP =
  'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9Zm12 1.5h1.5a2.5 2.5 0 0 1 0 5H16M7.5 3.5v2.5M10.5 3.5v2.5M13.5 3.5v2.5';

const open = ref(false);
const root = ref<HTMLElement | null>(null);
const button = ref<HTMLButtonElement | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

function later(next: boolean) {
  clearTimeout(timer);
  timer = setTimeout(() => (open.value = next), next ? 150 : 250);
}

function onPointerEnter(event: PointerEvent) {
  if (event.pointerType === 'mouse') later(true);
}

function onPointerLeave(event: PointerEvent) {
  if (event.pointerType === 'mouse') later(false);
}

function onFocusIn(event: FocusEvent) {
  const from = event.relatedTarget as Node | null;
  if (
    event.target === button.value &&
    !root.value?.contains(from) &&
    button.value?.matches(':focus-visible')
  ) {
    open.value = true;
  }
}

function onFocusOut(event: FocusEvent) {
  if (!root.value?.contains(event.relatedTarget as Node | null)) open.value = false;
}

function toggle() {
  clearTimeout(timer);
  open.value = !open.value;
}

function onKeydown(event: KeyboardEvent) {
  if (open.value && event.key === 'Escape') {
    open.value = false;
    button.value?.focus();
  }
}

function onClick(event: MouseEvent) {
  if (open.value && !root.value?.contains(event.target as Node)) open.value = false;
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('click', onClick);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  window.removeEventListener('keydown', onKeydown);
  window.removeEventListener('click', onClick);
});
</script>

<template>
  <section v-if="menu" class="menu-support" aria-labelledby="menu-support-title">
    <h2 id="menu-support-title" class="menu-title">
      <svg
        class="heart"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
        focusable="false"
      >
        <path fill="currentColor" :d="HEART" />
      </svg>
      {{ t('navSupport.label') }}
    </h2>
    <p class="pitch">{{ t('navSupport.pitch') }}</p>
    <a
      v-for="option in options"
      :key="option.key"
      class="option"
      :href="option.href"
      target="_blank"
      rel="noopener noreferrer"
    >
      <svg
        v-if="option.key === 'sponsors'"
        viewBox="0 0 16 16"
        width="22"
        height="22"
        aria-hidden="true"
        focusable="false"
      >
        <path fill="currentColor" :d="GITHUB" />
      </svg>
      <svg v-else viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
        <path
          :d="CUP"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span class="text">
        <strong>{{ option.name }}</strong>
        <small>{{ option.note }}</small>
      </span>
      <span class="sr-only">{{ ` ${t('support.newTab')}` }}</span>
    </a>
  </section>
  <div
    v-else
    ref="root"
    class="nav-support"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <button
      ref="button"
      type="button"
      class="pill"
      :aria-expanded="open ? 'true' : 'false'"
      aria-controls="nav-support-panel"
      :title="t('navSupport.title')"
      @click="toggle"
    >
      <svg
        class="heart"
        viewBox="0 0 16 16"
        width="16"
        height="16"
        aria-hidden="true"
        focusable="false"
      >
        <path fill="currentColor" :d="HEART" />
      </svg>
      <span class="label">{{ t('navSupport.label') }}</span>
    </button>
    <div id="nav-support-panel" class="panel" :hidden="!open">
      <p class="pitch">{{ t('navSupport.pitch') }}</p>
      <a
        v-for="option in options"
        :key="option.key"
        class="option"
        :href="option.href"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg
          v-if="option.key === 'sponsors'"
          viewBox="0 0 16 16"
          width="22"
          height="22"
          aria-hidden="true"
          focusable="false"
        >
          <path fill="currentColor" :d="GITHUB" />
        </svg>
        <svg v-else viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
          <path
            :d="CUP"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span class="text">
          <strong>{{ option.name }}</strong>
          <small>{{ option.note }}</small>
        </span>
        <span class="sr-only">{{ ` ${t('support.newTab')}` }}</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.nav-support {
  position: relative;
}

.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-width: var(--control-h);
  height: var(--control-h);
  padding: 0 0.9rem;
  border: 1.5px solid #3a414a;
  border-radius: var(--radius-control);
  background: var(--asphalt-2);
  color: var(--on-asphalt);
  font:
    600 0.95rem/1 var(--font-text),
    sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 150ms ease;
}

.pill:hover,
.pill[aria-expanded='true'] {
  border-color: var(--signal);
}

.pill:active {
  background: #2c323a;
}

.heart {
  flex: none;
  color: #ff8a8f;
}

.panel {
  position: absolute;
  z-index: 50;
  top: calc(100% + 0.6rem);
  right: 0;
  display: grid;
  gap: 0.5rem;
  width: min(20rem, calc(100vw - 2rem));
  padding: 1rem;
  border: 1.5px solid #3a414a;
  border-top: 4px solid var(--signal);
  border-radius: var(--radius-card);
  background: var(--asphalt);
  color: var(--on-asphalt);
  box-shadow: 0 12px 28px -12px rgb(0 0 0 / 70%);
  animation: drop 150ms ease-out;
}

.panel[hidden] {
  display: none;
}

.pitch {
  margin: 0 0 0.25rem;
  font-weight: 700;
  color: var(--on-asphalt);
}

.option {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.25rem;
  padding: 0.5rem 0.85rem;
  border: 1.5px solid #3a414a;
  border-radius: var(--radius-control);
  background: var(--asphalt-2);
  color: var(--on-asphalt);
  text-decoration: none;
  transition:
    border-color 150ms ease,
    color 150ms ease;
}

.option:hover {
  border-color: var(--signal);
  color: var(--signal);
}

.option svg {
  flex: none;
}

.text {
  display: grid;
  gap: 0.15rem;
  line-height: 1.25;
}

.text small {
  color: var(--on-asphalt-soft);
  font-size: 0.85rem;
}

.menu-support {
  display: grid;
  gap: 0.5rem;
  margin-top: 1.75rem;
}

.menu-title {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  margin: 0;
  font:
    700 1.1rem/1.2 var(--font-display),
    sans-serif;
  color: var(--on-asphalt);
}

.menu-support .option {
  width: 100%;
  min-height: 56px;
}

@keyframes drop {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .panel {
    animation: none;
  }
}

@media (max-width: 999px) {
  .nav-support {
    display: none;
  }
}

@media (max-width: 1199px) {
  .pill {
    padding: 0;
  }

  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
}
</style>
