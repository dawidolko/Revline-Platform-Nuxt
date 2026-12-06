<!--
  The application shell: the default layout around every page, and the web
  app manifest of the page language (Polish starts at /, English at /en/).
-->
<script setup lang="ts">
const { locale } = useI18n();

useHead({
  link: [
    {
      key: 'manifest',
      rel: 'manifest',
      href: computed(() =>
        locale.value === 'en' ? '/manifest-en.webmanifest' : '/manifest.webmanifest',
      ),
    },
  ],
});
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
