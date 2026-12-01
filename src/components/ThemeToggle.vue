<!--
  Switches between the light and the dark theme and remembers the choice on
  this device. The first paint already has the right theme: a small script in
  the head sets data-theme from the stored choice or the system preference.
-->
<script setup lang="ts">
const { t } = useI18n();
const dark = ref(false);

onMounted(() => {
  dark.value = document.documentElement.getAttribute('data-theme') === 'dark';
});

function toggle() {
  dark.value = !dark.value;
  const theme = dark.value ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('revline.theme', theme);
  } catch {
    return;
  }
}
</script>

<template>
  <button type="button" class="icon-btn" :aria-pressed="dark ? 'true' : 'false'" @click="toggle">
    <AppIcon :name="dark ? 'moon' : 'sun'" />
    <span class="sr-only">{{ t('theme.dark') }}</span>
  </button>
</template>
