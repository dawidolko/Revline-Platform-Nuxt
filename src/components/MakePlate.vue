<!--
  A make shown as an EU number plate: white plate, black rim, the blue band on
  the left. Plates are white in both themes, as real plates are. Rendered as a
  link when `to` is given, as a toggle button when `pressed` is given, and as
  plain text otherwise.
-->
<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string;
    slug?: string;
    to?: string;
    pressed?: boolean;
    small?: boolean;
    band?: string;
  }>(),
  { pressed: undefined, slug: undefined, to: undefined, band: undefined },
);
defineEmits<{ toggle: [] }>();
const isToggle = computed(() => props.pressed !== undefined);
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="plate" :class="{ 'plate-small': small }">
    <span class="plate-band" aria-hidden="true">{{ band ?? '' }}</span>
    <span class="plate-text"
      ><MakeLogo :slug="slug" :size="small ? 16 : 22" class="plate-logo" />{{ label }}</span
    >
  </NuxtLink>
  <button
    v-else-if="isToggle"
    type="button"
    class="plate"
    :class="{ 'plate-small': small, 'plate-off': !pressed }"
    :aria-pressed="pressed ? 'true' : 'false'"
    @click="$emit('toggle')"
  >
    <span class="plate-band" aria-hidden="true">{{ band ?? '' }}</span>
    <span class="plate-text"
      ><MakeLogo :slug="slug" :size="small ? 16 : 22" class="plate-logo" />{{ label }}</span
    >
  </button>
  <span v-else class="plate" :class="{ 'plate-small': small }">
    <span class="plate-band" aria-hidden="true">{{ band ?? '' }}</span>
    <span class="plate-text"
      ><MakeLogo :slug="slug" :size="small ? 16 : 22" class="plate-logo" />{{ label }}</span
    >
  </span>
</template>

<style scoped>
.plate {
  display: inline-flex;
  align-items: stretch;
  min-height: 44px;
  border: 2px solid #111418;
  border-radius: 5px;
  background: #fff;
  color: #111418;
  text-decoration: none;
  font:
    800 1rem/1 var(--font-text),
    sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  overflow: hidden;
  cursor: pointer;
  padding: 0;
}

span.plate {
  cursor: default;
}

.plate-band {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 1.15rem;
  padding-bottom: 0.2rem;
  background: var(--plate-blue);
  color: #fff;
  font-size: 0.62rem;
  letter-spacing: 0;
}

.plate-text {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.7rem;
  white-space: nowrap;
}

.plate-small {
  min-height: 28px;
  font-size: 0.9rem;
  border-width: 1.5px;
}

.plate-small .plate-band {
  width: 0.7rem;
}

.plate-small .plate-text {
  padding: 0.15rem 0.45rem;
}

a.plate-small {
  min-height: 24px;
}

.plate-off {
  background: transparent;
  color: var(--ink-soft);
  border-color: var(--ink-soft);
  border-style: dashed;
}

.plate-off .plate-band {
  background: var(--line);
  color: var(--ink);
}

a.plate:hover .plate-text,
button.plate:hover .plate-text {
  text-decoration: underline;
  text-decoration-thickness: 2px;
}
</style>
