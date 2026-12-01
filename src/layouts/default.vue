<!--
  The page frame: a skip link to the main content, the header, one <main>
  landmark and the footer.
-->
<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <div class="page">
    <a href="#main" class="skip-link">{{ t('nav.skip') }}</a>
    <SiteHeader />
    <main id="main" tabindex="-1" class="wrap main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main {
  flex: 1;
  padding-top: 2rem;
  padding-bottom: 4rem;
}

.main:focus {
  outline: none;
}
</style>
