<!--
  A make as a slider card: a road photograph from the shared CC0 pool, the
  make's plate linking to its page, and one or two lines of real counts from
  the snapshots. The photograph is decorative and loads lazily.
-->
<script setup lang="ts">
import { photoFor } from '#shared/photos';

defineProps<{ slug: string; name: string; to: string; lines: string[] }>();
</script>

<template>
  <article class="card make-card">
    <div class="make-card-photo" aria-hidden="true">
      <ResponsivePicture
        :name="photoFor(slug).name"
        :position="photoFor(slug).position"
        sizes="320px"
      />
    </div>
    <div class="make-card-body">
      <MakePlate :slug="slug" :label="name" :to="to" />
      <p v-for="line in lines" :key="line" class="make-card-line">{{ line }}</p>
    </div>
  </article>
</template>

<style scoped>
.make-card {
  height: 100%;
  overflow: hidden;
}

.make-card-photo {
  height: 7rem;
  background: var(--asphalt);
}

.make-card-body {
  position: relative;
  display: grid;
  justify-items: start;
  gap: 0.4rem;
  margin-top: -1.6rem;
  padding: 0 1.1rem 1.1rem;
}

.make-card-line {
  font-size: 0.92rem;
  color: var(--ink-soft);
}

.make-card-line:first-of-type {
  margin-top: 0.25rem;
  font-weight: 700;
  color: var(--ink);
}
</style>
