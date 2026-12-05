<!--
  The accessibility statement: the standard aimed at, how it is checked, what
  is known not to be perfect, and what the reading-preferences panel is and
  is not, under a photo banner like every other page.
-->
<script setup lang="ts">
import { REPO_URL } from '~/config/site';

definePageMeta({ layout: 'wide' });

const { t } = useI18n();
const trail = useTrail(() => [{ name: t('nav.accessibility'), to: '/accessibility/' }]);
useSeo(() => ({
  title: t('a11y.metaTitle'),
  description: t('a11y.description'),
  breadcrumbs: trail.value,
}));
</script>

<template>
  <div>
    <PageBanner
      :crumbs="trail"
      photo="window-mountains"
      position="50% 50%"
      :kicker="t('nav.accessibility')"
      :title="t('a11y.title')"
      :lede="t('a11y.intro')"
    />
    <div class="wrap a11y-body">
      <div class="prose">
        <h2>{{ t('a11y.doneTitle') }}</h2>
        <ul>
          <li>{{ t('a11y.done1') }}</li>
          <li>{{ t('a11y.done2') }}</li>
          <li>{{ t('a11y.done3') }}</li>
          <li>{{ t('a11y.done4') }}</li>
          <li>{{ t('a11y.done5') }}</li>
        </ul>
        <h2>{{ t('a11y.panelTitle') }}</h2>
        <p>{{ t('a11y.panel') }}</p>
        <h2>{{ t('a11y.limitsTitle') }}</h2>
        <ul>
          <li>{{ t('a11y.limit1') }}</li>
          <li>{{ t('a11y.limit2') }}</li>
          <li>{{ t('a11y.limit3') }}</li>
        </ul>
        <h2>{{ t('a11y.contactTitle') }}</h2>
        <p>
          {{ t('a11y.contact') }}
          <a rel="noopener noreferrer" :href="`${REPO_URL}/issues`">{{ t('a11y.issues') }}</a>.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.a11y-body {
  padding-top: 2.5rem;
  padding-bottom: 4rem;
}
</style>
