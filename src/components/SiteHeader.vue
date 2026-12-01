<!--
  The masthead: the ticker, the Revline wordmark, the main navigation with the
  garage badge, the language link and the theme switch. The navigation wraps
  on narrow screens instead of hiding behind a menu, so it works without
  JavaScript and with one tap.
-->
<script setup lang="ts">
const { t, locale } = useI18n();
const localePath = useLocalePath();
const switchLocalePath = useSwitchLocalePath();
const { cars, ready, unseen, loadRecalls } = useGarage();

watch(
  () => ready.value && cars.value.length > 0,
  (has) => {
    if (has) loadRecalls();
  },
  { immediate: true },
);

const links = computed(() => [
  { to: localePath('news'), label: t('nav.news') },
  { to: localePath('recalls'), label: t('nav.recalls') },
  { to: localePath('garage'), label: t('nav.garage'), badge: true },
  { to: localePath('calendar'), label: t('nav.calendar') },
  { to: localePath('makes'), label: t('nav.makes') },
]);

const menu = ref<HTMLDialogElement | null>(null);
const route = useRoute();

function openMenu() {
  menu.value?.showModal();
}

function closeMenu() {
  menu.value?.close();
}

function backdropClose(event: MouseEvent) {
  if (event.target === menu.value) closeMenu();
}

watch(
  () => route.fullPath,
  () => closeMenu(),
);

const other = computed(() => (locale.value === 'pl' ? 'en' : 'pl'));
</script>

<template>
  <header class="site-header">
    <NewsTicker />
    <div class="masthead wrap">
      <NuxtLink :to="localePath('index')" class="wordmark">
        <span class="wordmark-name">Revline</span>
        <span class="wordmark-tag">{{ t('app.tagline') }}</span>
      </NuxtLink>
      <div class="masthead-tools">
        <button type="button" class="menu-btn" aria-haspopup="dialog" @click="openMenu">
          {{ t('nav.menu') }}
        </button>
        <NuxtLink :to="switchLocalePath(other)" :hreflang="other" :lang="other" class="lang-link">
          {{ other === 'en' ? 'English' : 'Polski' }}
        </NuxtLink>
        <ThemeToggle />
      </div>
    </div>
    <dialog ref="menu" class="drawer" :aria-label="t('nav.label')" @click="backdropClose">
      <button type="button" class="menu-btn drawer-close" @click="closeMenu">
        {{ t('nav.close') }}
      </button>
      <ul>
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" class="drawer-link">{{ link.label }}</NuxtLink>
        </li>
        <li>
          <NuxtLink
            :to="switchLocalePath(other)"
            :hreflang="other"
            :lang="other"
            class="drawer-link"
          >
            {{ other === 'en' ? 'English' : 'Polski' }}
          </NuxtLink>
        </li>
      </ul>
    </dialog>
    <nav class="main-nav" :aria-label="t('nav.label')">
      <ul class="wrap">
        <li v-for="link in links" :key="link.to">
          <NuxtLink :to="link.to" class="nav-link">
            {{ link.label }}
            <span v-if="link.badge && unseen.length" class="nav-badge">
              {{ unseen.length }}<span class="sr-only">{{ t('garage.badge', unseen.length) }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  background: var(--surface);
  border-bottom: 3px solid var(--ink);
}

.masthead {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 1rem;
  padding-bottom: 0.5rem;
}

.wordmark {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 1rem;
  text-decoration: none;
  color: var(--ink);
}

.wordmark-name {
  font:
    italic 800 clamp(2.3rem, 5vw, 3.4rem) / 0.9 'Barlow Condensed',
    sans-serif;
  letter-spacing: -0.02em;
}

.wordmark-tag {
  color: var(--ink-soft);
  font-size: 0.95rem;
}

.masthead-tools {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.lang-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 0.5rem;
  font-weight: 600;
}

:deep(.icon-btn) {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 2px solid var(--ink);
  border-radius: 3px;
  background: transparent;
  color: var(--ink);
  cursor: pointer;
}

.main-nav ul {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1.5rem;
  margin: 0 auto;
  list-style: none;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  font:
    600 1.25rem/1 'Barlow Condensed',
    sans-serif;
  text-decoration: none;
  color: var(--ink);
  border-bottom: 4px solid transparent;
}

.nav-link:hover {
  border-bottom-color: var(--line);
}

.nav-link.router-link-active {
  border-bottom-color: var(--signal);
}

.nav-badge {
  display: inline-grid;
  place-items: center;
  min-width: 1.4rem;
  height: 1.4rem;
  padding: 0 0.3rem;
  border-radius: 999px;
  background: var(--recall-solid);
  color: #fff;
  font:
    600 0.85rem/1 'Barlow',
    sans-serif;
}

.menu-btn {
  display: none;
  align-items: center;
  min-height: 44px;
  padding: 0 0.9rem;
  border: 2px solid var(--ink);
  border-radius: 3px;
  background: transparent;
  color: var(--ink);
  font:
    600 1.1rem/1 'Barlow Condensed',
    sans-serif;
  cursor: pointer;
}

.drawer {
  position: fixed;
  inset: 0 0 0 auto;
  width: min(20rem, 100vw);
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0;
  padding: 1rem;
  border: 0;
  border-left: 3px solid var(--ink);
  background: var(--surface);
  color: var(--ink);
}

.drawer::backdrop {
  background: rgb(0 0 0 / 55%);
}

.drawer ul {
  margin: 1rem 0 0;
  padding: 0;
  list-style: none;
}

.drawer-close {
  display: inline-flex;
  margin-left: auto;
}

.drawer-link {
  display: flex;
  align-items: center;
  min-height: 52px;
  border-bottom: 1px solid var(--line);
  font:
    600 1.5rem/1 'Barlow Condensed',
    sans-serif;
  color: var(--ink);
  text-decoration: none;
}

.drawer-link.router-link-active {
  border-bottom: 4px solid var(--signal);
}

@media (min-width: 720px) {
  .drawer {
    display: none;
  }
}

@media (max-width: 719px) {
  .menu-btn:not(.drawer-close) {
    display: inline-flex;
  }
  .lang-link {
    display: none;
  }
  .main-nav {
    display: none;
  }
}

@media (max-width: 599px) {
  .wordmark-tag {
    display: none;
  }
  .main-nav ul {
    gap: 0 1rem;
  }
  .nav-link {
    font-size: 1.12rem;
  }
}
</style>
