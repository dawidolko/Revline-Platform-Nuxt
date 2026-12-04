<!--
  The frame of a long inner page: a sticky "On this page" strip on desktop,
  drawn as a lane of asphalt with the current section marked by a signal-yellow
  road line, that follows the reader (scroll-spy), a collapsible bar on small
  screens, and the page content at full width below it. The list links to the section ids, marks the
  current section with aria-current="location", slides an indicator between
  entries, and updates the address hash as the reader scrolls. Section ids get
  a scroll margin so a jump lands below the sticky header.
-->
<script setup lang="ts">
const props = defineProps<{ sections: { id: string; label: string }[] }>();
const { t } = useI18n();
const active = ref('');
const open = ref(false);
let observer: IntersectionObserver | null = null;
let touched = false;

function pick(visible: Set<string>) {
  const first = props.sections.find((section) => visible.has(section.id));
  if (!first || first.id === active.value) return;
  active.value = first.id;
  if (touched) history.replaceState(history.state, '', `#${first.id}`);
}

function watchSections() {
  observer?.disconnect();
  const visible = new Set<string>();
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id);
        else visible.delete(entry.target.id);
      }
      pick(visible);
    },
    { rootMargin: '-15% 0px -65% 0px' },
  );
  for (const section of props.sections) {
    const element = document.getElementById(section.id);
    if (element) observer.observe(element);
  }
}

function jump(id: string) {
  open.value = false;
  touched = true;
  active.value = id;
  document.getElementById(id)?.scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
  history.replaceState(history.state, '', `#${id}`);
}

onMounted(() => {
  const start = location.hash.slice(1);
  active.value = props.sections.some((s) => s.id === start) ? start : (props.sections[0]?.id ?? '');
  window.addEventListener('scroll', () => (touched = true), { once: true, passive: true });
  nextTick(watchSections);
});
watch(
  () => props.sections.map((s) => s.id).join(),
  () => nextTick(watchSections),
);
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div class="wrap shell">
    <aside class="toc" :aria-label="t('toc.title')">
      <details
        class="toc-mobile"
        :open="open"
        @toggle="open = ($event.target as HTMLDetailsElement).open"
      >
        <summary>{{ t('toc.title') }}</summary>
        <nav :aria-label="t('toc.title')">
          <ul>
            <li v-for="section in sections" :key="section.id">
              <a
                :href="`#${section.id}`"
                :aria-current="active === section.id ? 'location' : undefined"
                @click.prevent="jump(section.id)"
                >{{ section.label }}</a
              >
            </li>
          </ul>
        </nav>
      </details>
      <nav class="toc-desktop" :aria-label="t('toc.title')">
        <p class="toc-title">{{ t('toc.title') }}</p>
        <ul>
          <li v-for="section in sections" :key="section.id">
            <a
              :href="`#${section.id}`"
              :aria-current="active === section.id ? 'location' : undefined"
              @click.prevent="jump(section.id)"
              >{{ section.label }}</a
            >
          </li>
        </ul>
      </nav>
    </aside>
    <div class="shell-main page-stack"><slot /></div>
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  gap: 1.5rem;
  padding-top: 2rem;
  padding-bottom: 4rem;
}

.shell-main {
  min-width: 0;
}

.toc-desktop {
  display: none;
}

.toc-mobile {
  border: 1px solid var(--line-soft);
  border-radius: var(--radius-card);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.toc-mobile summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: var(--control-h);
  padding: 0.7rem 1rem;
  font-weight: 700;
  list-style: none;
  cursor: pointer;
}

.toc-mobile summary::before {
  display: none;
}

.toc-mobile summary::after {
  content: '';
  flex: none;
  width: 14px;
  height: 14px;
  background: var(--chevron) center / 14px no-repeat;
  transition: transform 150ms ease;
}

.toc-mobile[open] summary::after {
  transform: rotate(180deg);
}

.toc-mobile ul,
.toc-desktop ul {
  display: grid;
  gap: 0.15rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.toc-mobile ul {
  padding: 0 0.5rem 0.75rem;
}

.toc-title {
  margin-bottom: 0.6rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--ink-soft);
}

.toc a {
  position: relative;
  display: block;
  min-height: 36px;
  padding: 0.45rem 0.75rem;
  border-left: 3px solid var(--line);
  color: var(--ink-soft);
  font-weight: 600;
  text-decoration: none;
  transition:
    color 150ms ease,
    border-color 150ms ease,
    background-color 150ms ease;
}

.toc a:hover {
  color: var(--ink);
  background: var(--surface);
}

.toc a[aria-current='location'] {
  border-left-color: var(--signal);
  background: var(--surface);
  color: var(--ink);
}

.toc a[aria-current='location'] {
  border-radius: 0 8px 8px 0;
}

.toc a[aria-current='location']::before {
  content: '';
  position: absolute;
  left: -3px;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--ink);
  animation: toc-in 200ms ease-out;
  transform-origin: top;
}

@keyframes toc-in {
  from {
    transform: scaleY(0);
  }
}
@media (min-width: 1080px) {
  .shell {
    padding-top: 0;
  }

  .toc {
    position: sticky;
    top: 0;
    z-index: 20;
    align-self: start;
    background: var(--asphalt);
    box-shadow: 0 0 0 100vmax var(--asphalt);
    clip-path: inset(0 -100vmax);
  }

  .toc-mobile {
    display: none;
  }

  .toc-desktop {
    display: flex;
    align-items: center;
    gap: 1.5rem;
  }

  .toc-desktop .toc-title {
    margin: 0;
    color: var(--on-asphalt-soft);
    white-space: nowrap;
  }

  .toc-desktop ul {
    display: flex;
    gap: 0.25rem;
    overflow-x: auto;
    scrollbar-width: thin;
  }

  .toc-desktop a {
    display: flex;
    align-items: center;
    min-height: 48px;
    padding: 0 0.9rem;
    border-left: 0;
    border-bottom: 3px solid transparent;
    color: var(--on-asphalt-soft);
    white-space: nowrap;
  }

  .toc-desktop a:hover {
    color: var(--on-asphalt);
    background: var(--asphalt-2);
  }

  .toc-desktop a[aria-current='location'] {
    color: var(--on-asphalt);
    background: transparent;
    border-radius: 0;
    border-bottom-color: var(--signal);
  }

  .toc-desktop a[aria-current='location']::before {
    display: none;
  }
}
</style>
