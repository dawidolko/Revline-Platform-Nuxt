<!--
  A teaser with a photograph on one side and text on the other, used for the
  garage and the launch calendar on the front page. The photograph is
  decorative (empty alt) and loads lazily.
-->
<script setup lang="ts">
defineProps<{ photo: string; position?: string; reverse?: boolean; titleId: string }>();
</script>

<template>
  <section class="section" :class="{ 'section-alt': reverse }" :aria-labelledby="titleId">
    <div class="wrap split" :class="{ 'split-reverse': reverse }">
      <div class="split-photo">
        <ResponsivePicture
          :name="photo"
          :position="position"
          sizes="(min-width: 1080px) 560px, 100vw"
        />
      </div>
      <div class="split-text"><slot /></div>
    </div>
  </section>
</template>

<style scoped>
.split {
  display: grid;
  gap: 1.75rem;
  align-items: center;
}

@media (min-width: 1080px) {
  .split {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 3rem;
  }
  .split-reverse .split-photo {
    order: 2;
  }
}

.split-photo {
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 6px;
  background: var(--line);
}

.split-text {
  display: grid;
  gap: 1rem;
  justify-items: start;
}
</style>
