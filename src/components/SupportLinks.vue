<!--
  Links to support the project: GitHub Sponsors always, Patronite only once
  PATRONITE_URL in src/config/site.ts is filled in.
-->
<script setup lang="ts">
import { PATRONITE_URL, SPONSORS_URL } from '~/config/site';

defineProps<{ buttons?: boolean }>();
const { t } = useI18n();
</script>

<template>
  <ul class="support-links" :class="{ 'as-buttons': buttons }">
    <li>
      <a rel="noopener noreferrer" :href="SPONSORS_URL" :class="{ 'btn btn-signal': buttons }">{{
        t('support.sponsors')
      }}</a>
    </li>
    <li v-if="PATRONITE_URL">
      <a rel="noopener noreferrer" :href="PATRONITE_URL" :class="{ btn: buttons }">{{
        t('support.patronite')
      }}</a>
    </li>
  </ul>
</template>

<style scoped>
.support-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
</style>
