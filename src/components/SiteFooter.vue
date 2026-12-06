<!--
  The footer on the same asphalt as the masthead, under a lane marking: what
  Revline is and is not, the main sections, the pages about the service, the
  support links, the author, the brand notice and a back-to-top button.
  Below 1360 px the footer ends with room for the floating support and
  accessibility buttons, so they never cover its last row.
-->
<script setup lang="ts">
import { AUTHOR_NAME, AUTHOR_URL, REPO_URL } from '~/config/site';

const { t, locale } = useI18n();
const switchLocalePath = useSwitchLocalePath();
const other = computed(() => (locale.value === 'pl' ? 'en' : 'pl'));

function toTop() {
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });
  document.getElementById('main')?.focus({ preventScroll: true });
}
const localePath = useLocalePath();
const sections = ['news', 'recalls', 'garage', 'calendar', 'makes'] as const;
</script>

<template>
  <footer class="site-footer">
    <div class="lane" aria-hidden="true" />
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <p class="footer-mark">
          <span class="footer-logo" aria-hidden="true"><AppIcon name="road" :size="20" /></span>
          Revline
        </p>
        <p class="footer-about">{{ t('footer.about') }}</p>
      </div>
      <nav :aria-label="t('footer.navLabel')" class="footer-nav">
        <div>
          <p class="footer-heading">{{ t('footer.explore') }}</p>
          <ul class="footer-list">
            <li v-for="key in sections" :key="key">
              <NuxtLink :to="localePath(key)">{{ t(`nav.${key}`) }}</NuxtLink>
            </li>
          </ul>
        </div>
        <div>
          <p class="footer-heading">{{ t('footer.info') }}</p>
          <ul class="footer-list">
            <li>
              <NuxtLink :to="localePath('sources')">{{ t('nav.sources') }}</NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('accessibility')">{{ t('nav.accessibility') }}</NuxtLink>
            </li>
            <li>
              <NuxtLink :to="switchLocalePath(other)" :hreflang="other" :lang="other">{{
                other === 'en' ? 'English' : 'Polski'
              }}</NuxtLink>
            </li>
            <li>
              <a :href="REPO_URL" rel="noopener noreferrer">{{ t('footer.code') }}</a>
            </li>
          </ul>
        </div>
      </nav>
      <div class="footer-support">
        <p class="footer-heading">{{ t('footer.support') }}</p>
        <p class="footer-support-text">{{ t('footer.supportPitch') }}</p>
        <SupportLinks on-dark />
        <NuxtLink :to="localePath('support')" class="footer-more">{{ t('nav.support') }}</NuxtLink>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <p>
        {{ t('footer.author') }}
        <a rel="noopener noreferrer" :href="AUTHOR_URL">{{ AUTHOR_NAME }}</a>.
        {{ t('footer.license') }}
      </p>
      <div class="footer-actions">
        <button type="button" class="install-app" data-pwa-install>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path
              d="M12 3v12m-5-5 5 5 5-5M5 20h14"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {{ t('footer.install') }}
        </button>
        <button type="button" class="to-top" @click="toTop">
          <span class="to-top-icon" aria-hidden="true"><AppIcon name="arrow" :size="18" /></span>
          {{ t('footer.top') }}
        </button>
      </div>
      <p class="footer-brands">{{ t('footer.brands') }}</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--asphalt);
  color: var(--on-asphalt);
  padding-bottom: 1.5rem;
}

@media (max-width: 1360px) {
  .site-footer {
    padding-bottom: 8rem;
  }
}

.site-footer :focus-visible {
  outline-color: var(--signal);
}

.lane {
  height: 4px;
  margin-bottom: 3rem;
  background: repeating-linear-gradient(90deg, var(--signal) 0 28px, transparent 28px 46px);
}

.footer-grid {
  display: grid;
  gap: 2.25rem;
}

@media (min-width: 820px) {
  .footer-grid {
    grid-template-columns: 1.4fr 1.6fr 1.2fr;
    gap: 3rem;
  }
}

.footer-mark {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font:
    800 1.6rem/1 var(--font-display),
    sans-serif;
  letter-spacing: -0.03em;
}

.footer-logo {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: var(--signal);
  color: var(--signal-ink);
}

.footer-about,
.footer-support-text {
  max-width: 46ch;
  margin-top: 0.9rem;
  color: var(--on-asphalt-soft);
  font-size: 0.95rem;
}

.footer-support-text {
  margin: 0 0 1rem;
}

.footer-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.footer-heading {
  margin-bottom: 0.6rem;
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--on-asphalt);
}

.footer-list {
  display: grid;
  gap: 0.1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer-list a,
.footer-more,
.footer-bottom a {
  color: var(--on-asphalt-soft);
}

.footer-list a {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  text-decoration: none;
}

.footer-list a:hover,
.footer-more:hover,
.footer-bottom a:hover {
  color: var(--signal);
}

.footer-more {
  display: inline-block;
  margin-top: 0.75rem;
  padding: 0.3rem 0;
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1rem;
  margin-top: 2.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--asphalt-2);
  color: var(--on-asphalt-soft);
  font-size: 0.88rem;
}

.footer-brands {
  flex-basis: 100%;
}

.to-top,
.install-app {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0 1rem;
  border: 1.5px solid var(--on-asphalt-soft);
  border-radius: 9px;
  background: transparent;
  color: var(--on-asphalt);
  font:
    600 0.95rem/1 var(--font-text),
    sans-serif;
  cursor: pointer;
}

.footer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.install-app {
  display: none;
}

html[data-pwa] .install-app {
  display: inline-flex;
}

.to-top-icon {
  display: inline-grid;
  transform: rotate(-90deg);
}

.to-top:hover,
.install-app:hover {
  border-color: var(--signal);
  color: var(--signal);
}
</style>
