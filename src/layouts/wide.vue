<!--
  The page frame for pages that open with a full-width photo banner: a skip
  link, the header, one <main> landmark without side padding (each section
  sets its own width) and the footer.
-->
<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <div class="page">
    <a href="#main" class="skip-link">{{ t('nav.skip') }}</a>
    <SiteHeader />
    <main id="main" tabindex="-1" class="main">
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
  padding-top: 0;
}

.main:focus {
  outline: none;
}
</style>
