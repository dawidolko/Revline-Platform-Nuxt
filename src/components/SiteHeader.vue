<!--
  The masthead on an asphalt band: the ticker, the Revline wordmark, the main
  navigation with the garage badge, the support pill, a PL/EN switch and the
  theme switch, and a dashed lane marking under it. Up to 999 px the
  navigation moves into a drawer (a modal dialog: focus stays inside, Escape
  and a route change close it) that ends with the two support options.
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
        <span class="wordmark-mark" aria-hidden="true"><AppIcon name="road" :size="22" /></span>
        <span class="wordmark-name">Revline</span>
        <span class="wordmark-tag">{{ t('app.tagline') }}</span>
      </NuxtLink>
      <nav class="main-nav" :aria-label="t('nav.label')">
        <ul>
          <li v-for="link in links" :key="link.to">
            <NuxtLink :to="link.to" class="nav-link">
              {{ link.label }}
              <span v-if="link.badge && unseen.length" class="nav-badge">
                {{ unseen.length
                }}<span class="sr-only">{{ t('garage.badge', unseen.length) }}</span>
              </span>
            </NuxtLink>
          </li>
        </ul>
      </nav>
      <div class="masthead-tools">
        <NavSupport />
        <p class="lang-switch">
          <span class="sr-only">{{ t('footer.language') }}:</span>
          <template v-for="code in ['pl', 'en']" :key="code">
            <span v-if="code === locale" class="lang-current" aria-current="true">{{
              code.toUpperCase()
            }}</span>
            <NuxtLink
              v-else
              :to="switchLocalePath(code as 'pl' | 'en')"
              :hreflang="code"
              :lang="code"
              >{{ code.toUpperCase()
              }}<span class="sr-only">, {{ code === 'en' ? 'English' : 'Polski' }}</span></NuxtLink
            >
          </template>
        </p>
        <ThemeToggle />
        <button type="button" class="menu-btn" aria-haspopup="dialog" @click="openMenu">
          <AppIcon name="menu" :size="20" />
          <span class="menu-label">{{ t('nav.menu') }}</span>
        </button>
      </div>
    </div>
    <div class="lane" aria-hidden="true" />
    <dialog ref="menu" class="drawer" :aria-label="t('nav.label')" @click="backdropClose">
      <button type="button" class="menu-btn drawer-close" @click="closeMenu">
        <AppIcon name="close" :size="20" />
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
      <NavSupport menu />
    </dialog>
  </header>
</template>

<style scoped>
.site-header {
  background: var(--asphalt) var(--grain);
  color: var(--on-asphalt);
}

.site-header :focus-visible {
  outline-color: var(--signal);
}

.masthead {
  display: flex;
  align-items: center;
  gap: 1rem 1.5rem;
  min-height: 72px;
}

.wordmark {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  text-decoration: none;
  color: var(--on-asphalt);
}

.wordmark-mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: var(--radius-control);
  background: var(--signal);
  color: var(--signal-ink);
}

.wordmark-name {
  font:
    800 1.6rem/1 var(--font-display),
    sans-serif;
  letter-spacing: -0.02em;
}

.wordmark-tag {
  display: none;
  max-width: 17rem;
  padding-left: 0.75rem;
  border-left: 1px solid var(--asphalt-2);
  color: var(--on-asphalt-soft);
  font-size: 0.85rem;
  line-height: 1.3;
}

@media (min-width: 1360px) {
  .masthead {
    column-gap: 1rem;
  }
  .wordmark-tag {
    display: block;
    max-width: 13.5rem;
  }
}

.main-nav {
  flex: 1;
}

.main-nav ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: var(--control-h);
  padding: 0 0.8rem;
  border-radius: var(--radius-control);
  font:
    600 0.98rem/1 var(--font-text),
    sans-serif;
  text-decoration: none;
  color: var(--on-asphalt);
  transition: background-color 150ms ease;
}

.nav-link:hover {
  background: var(--asphalt-2);
}

.nav-link.router-link-active {
  background: var(--asphalt-2);
}

.nav-link.router-link-active::after {
  content: '';
  position: absolute;
  left: 0.8rem;
  right: 0.8rem;
  bottom: 6px;
  height: 3px;
  border-radius: 2px;
  background: var(--signal);
}

@media (min-width: 1360px) {
  .nav-link {
    padding: 0 0.65rem;
  }
  .nav-link.router-link-active::after {
    left: 0.65rem;
    right: 0.65rem;
  }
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
    700 0.8rem/1 var(--font-text),
    sans-serif;
}

.masthead-tools {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
}

.lang-switch {
  display: flex;
  height: var(--control-h);
  margin: 0;
  padding: 3px;
  border: 1.5px solid #3a414a;
  border-radius: var(--radius-control);
  background: var(--asphalt-2);
}

.lang-switch:hover {
  border-color: var(--signal);
}

.lang-switch a,
.lang-current {
  display: grid;
  place-items: center;
  min-width: 40px;
  height: 100%;
  border-radius: 3px;
  font:
    700 0.85rem/1 var(--font-text),
    sans-serif;
  letter-spacing: 0.04em;
  text-decoration: none;
  color: var(--on-asphalt-soft);
}

.lang-switch a:hover {
  color: var(--on-asphalt);
  background: #2c323a;
}

.lang-current {
  background: var(--signal);
  color: var(--signal-ink);
}

:deep(.icon-btn) {
  display: grid;
  place-items: center;
  width: var(--control-h);
  height: var(--control-h);
  border: 1.5px solid #3a414a;
  border-radius: var(--radius-control);
  background: var(--asphalt-2);
  color: var(--signal);
  cursor: pointer;
  transition: border-color 150ms ease;
}

:deep(.icon-btn:hover) {
  border-color: var(--signal);
}

:deep(.icon-btn:active) {
  background: #2c323a;
}

.lane {
  height: 4px;
  background: repeating-linear-gradient(90deg, var(--signal) 0 28px, transparent 28px 46px)
    var(--asphalt);
}

.menu-btn:hover {
  border-color: var(--signal);
}

.menu-btn {
  display: none;
  align-items: center;
  gap: 0.45rem;
  height: var(--control-h);
  padding: 0 0.9rem;
  border: 1.5px solid #3a414a;
  border-radius: var(--radius-control);
  background: var(--asphalt-2);
  color: var(--on-asphalt);
  font:
    600 1rem/1 var(--font-text),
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
  padding: 1rem 1.25rem;
  border: 0;
  border-left: 4px solid var(--signal);
  background: var(--asphalt);
  color: var(--on-asphalt);
}

.drawer::backdrop {
  background: rgb(0 0 0 / 60%);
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
  min-height: 56px;
  border-bottom: 1px solid var(--asphalt-2);
  font:
    700 1.3rem/1 var(--font-display),
    sans-serif;
  color: var(--on-asphalt);
  text-decoration: none;
}

.drawer-link.router-link-active {
  color: var(--signal);
}

.drawer :focus-visible {
  outline-color: var(--signal);
}

@media (min-width: 1000px) {
  .drawer {
    display: none;
  }
}

@media (max-width: 999px) {
  .menu-btn:not(.drawer-close) {
    display: inline-flex;
  }
  .main-nav {
    display: none;
  }
}

@media (max-width: 480px) {
  .masthead {
    gap: 0.5rem;
  }
  .lang-switch {
    display: none;
  }
  .menu-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }
  .wordmark-name {
    font-size: 1.5rem;
  }
  .wordmark-mark {
    width: 32px;
    height: 32px;
  }
  .lang-switch a,
  .lang-current {
    min-width: 36px;
  }
  .menu-btn {
    padding: 0 0.65rem;
  }
}
</style>
