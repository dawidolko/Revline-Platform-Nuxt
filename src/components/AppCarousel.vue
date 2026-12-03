<!--
  A horizontal slider of cards: a scroll-snap track that works with touch,
  trackpad and the keyboard (the track is focusable, the arrow keys move one
  card), previous and next buttons in the slider's own header so they never
  sit outside the viewport, and an optional slow auto-advance that stops on
  hover, on keyboard focus and with the pause button (WCAG 2.2.2), and never
  starts when the reader prefers reduced motion. Items are <li> elements
  passed in the default slot.
-->
<script setup lang="ts">
const props = defineProps<{ label: string; autoplay?: number; width?: string }>();
const { t } = useI18n();
const track = ref<HTMLUListElement | null>(null);
const atStart = ref(true);
const atEnd = ref(false);
const paused = ref(false);
const hovering = ref(false);
const reduced = ref(true);
let timer: ReturnType<typeof setInterval> | null = null;

function step(): number {
  const first = track.value?.querySelector('li');
  if (!first || !track.value) return 300;
  const gap = parseFloat(getComputedStyle(track.value).columnGap) || 0;
  return first.getBoundingClientRect().width + gap;
}

function update() {
  const el = track.value;
  if (!el) return;
  atStart.value = el.scrollLeft <= 4;
  atEnd.value = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
}

function move(direction: 1 | -1) {
  track.value?.scrollBy({ left: direction * step(), behavior: reduced.value ? 'auto' : 'smooth' });
}

function advance() {
  if (paused.value || hovering.value || !track.value) return;
  if (track.value.contains(document.activeElement)) return;
  if (atEnd.value) track.value.scrollTo({ left: 0, behavior: 'smooth' });
  else move(1);
}

function keys(event: KeyboardEvent) {
  if (event.target !== track.value) return;
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    move(1);
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    move(-1);
  }
}

onMounted(() => {
  reduced.value = matchMedia('(prefers-reduced-motion: reduce)').matches;
  update();
  if (props.autoplay && !reduced.value) timer = setInterval(advance, props.autoplay);
});
onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>

<template>
  <div
    class="carousel"
    role="group"
    aria-roledescription="carousel"
    :aria-label="label"
    :style="width ? { '--card-width': width } : undefined"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
  >
    <div class="carousel-bar">
      <div class="carousel-head"><slot name="head" /></div>
      <div class="carousel-controls">
        <button
          v-if="autoplay && !reduced"
          type="button"
          class="carousel-btn"
          :aria-pressed="paused ? 'true' : 'false'"
          :aria-label="t('carousel.pause')"
          @click="paused = !paused"
        >
          <AppIcon :name="paused ? 'play' : 'pause'" :size="16" />
        </button>
        <button
          type="button"
          class="carousel-btn"
          :disabled="atStart"
          :aria-label="t('carousel.previous')"
          @click="move(-1)"
        >
          <span class="flip"><AppIcon name="arrow" :size="18" /></span>
        </button>
        <button
          type="button"
          class="carousel-btn"
          :disabled="atEnd"
          :aria-label="t('carousel.next')"
          @click="move(1)"
        >
          <AppIcon name="arrow" :size="18" />
        </button>
      </div>
    </div>
    <ul
      ref="track"
      class="carousel-track"
      tabindex="0"
      :aria-label="t('carousel.hint', { label })"
      @scroll.passive="update"
      @keydown="keys"
    >
      <slot />
    </ul>
  </div>
</template>

<style scoped>
.carousel {
  display: grid;
  gap: 1rem;
  min-width: 0;
}

.carousel-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
}

.carousel-head {
  min-width: 0;
  flex: 1 1 18rem;
}

.carousel-controls {
  display: flex;
  gap: 0.4rem;
}

.carousel-btn {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1.5px solid var(--ink-soft);
  border-radius: var(--radius-control);
  background: var(--surface);
  color: var(--ink);
  cursor: pointer;
  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.carousel-btn:hover:not(:disabled) {
  background: var(--ink);
  color: var(--bg);
}

.carousel-btn:active:not(:disabled) {
  background: var(--ink-soft);
}

.carousel-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.flip {
  display: grid;
  transform: scaleX(-1);
}

.carousel-track {
  position: relative;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: var(--card-width, min(82%, 19rem));
  gap: 1rem;
  margin: 0;
  padding: 0.25rem 0.1rem 1rem;
  list-style: none;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 0.1rem;
  scrollbar-width: thin;
  scrollbar-color: var(--line) transparent;
  mask-image: linear-gradient(90deg, #000 calc(100% - 3rem), transparent);
}

.carousel-track > :deep(li:last-child) {
  margin-right: 3rem;
}

.carousel-track:focus-visible {
  outline-offset: 4px;
}

.carousel-track > :deep(li) {
  scroll-snap-align: start;
  min-width: 0;
}
</style>
