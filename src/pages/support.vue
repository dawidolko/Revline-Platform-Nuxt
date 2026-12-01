<!--
  How to support Revline: what the support pays for and the links to GitHub
  Sponsors and, once its address is set, Patronite.
-->
<script setup lang="ts">
const { t } = useI18n();
useSeo(() => ({ title: t('support.title'), description: t('support.description') }));
</script>

<template>
  <div class="page-stack">
    <header class="page-head">
      <h1>{{ t('support.title') }}</h1>
      <p class="lede">{{ t('support.intro') }}</p>
    </header>
    <div class="prose">
      <p>{{ t('support.what') }}</p>
      <p>{{ t('support.free') }}</p>
    </div>
    <SupportLinks buttons />
  </div>
</template>
