<!--
  The footer: what Revline is and is not, links to the sources, the support
  page and the accessibility statement, the support links and the author.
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
</script>

<template>
  <footer class="site-footer">
    <div class="wrap footer-grid">
      <div>
        <p class="footer-mark display">Revline</p>
        <p class="muted footer-about">{{ t('footer.about') }}</p>
      </div>
      <nav :aria-label="t('footer.navLabel')">
        <ul class="footer-list">
          <li>
            <NuxtLink :to="localePath('sources')">{{ t('nav.sources') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink :to="localePath('support')">{{ t('nav.support') }}</NuxtLink>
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
      </nav>
      <div>
        <p class="footer-heading">{{ t('footer.support') }}</p>
        <SupportLinks />
      </div>
    </div>
    <div class="wrap footer-bottom muted">
      <p>
        {{ t('footer.author') }}
        <a rel="noopener noreferrer" :href="AUTHOR_URL">{{ AUTHOR_NAME }}</a>.
        {{ t('footer.license') }}
      </p>
      <p class="footer-brands">{{ t('footer.brands') }}</p>
      <button type="button" class="to-top" @click="toTop">{{ t('footer.top') }}</button>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 0;
  border-top: 3px solid var(--ink);
  background: var(--surface);
  padding: 2rem 0 1.5rem;
}

.footer-grid {
  display: grid;
  gap: 2rem;
}

@media (min-width: 820px) {
  .footer-grid {
    grid-template-columns: 2fr 1fr 1fr;
  }
}

.footer-mark {
  font-size: 2rem;
}

.footer-about {
  max-width: 52ch;
  margin-top: 0.5rem;
}

.footer-heading {
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.footer-list {
  display: grid;
  gap: 0.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.footer-list a,
.site-footer :deep(.support-links a) {
  display: inline-block;
  padding: 0.3rem 0;
}

.footer-bottom {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
  font-size: 0.9rem;
}
.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.footer-brands {
  flex-basis: 100%;
  order: 3;
}

.to-top {
  min-height: 44px;
  padding: 0 1rem;
  border: 2px solid var(--ink);
  border-radius: 3px;
  background: transparent;
  color: var(--ink);
  font:
    600 1.05rem/1 'Inter',
    sans-serif;
  cursor: pointer;
}

.to-top:hover {
  background: var(--signal);
  color: var(--signal-ink);
  border-color: var(--signal-ink);
}
</style>
