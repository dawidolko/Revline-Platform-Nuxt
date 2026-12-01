<!--
  One recall: the red recall tag (red is used for nothing else on the site),
  the registry it comes from, the make and models with model years, the
  hazard, the consequence, the remedy behind a disclosure, and a link to the
  official notice. In the garage it also says whether the car matches for sure
  (NHTSA lists model years) or only possibly (Safety Gate does not).
-->
<script setup lang="ts">
import {
  EU_RECALL_HOSTS as EU_HOSTS,
  SAFETY_GATE_FALLBACK as EU_FALLBACK,
  safeHref,
} from '#shared/safe-url';
import type { MatchKind } from '#shared/match';
import type { Recall } from '#shared/types';

const props = defineProps<{ recall: Recall; match?: MatchKind; headingLevel?: 2 | 3 | 4 }>();
const { t, locale } = useI18n();
const content = computed(() => recallText(props.recall, locale.value));
const otherLang = computed(() =>
  content.value.lang !== locale.value ? content.value.lang : undefined,
);
const heading = computed(() => `h${props.headingLevel ?? 3}`);
const usModels = computed(() => (props.recall.source === 'us' ? props.recall.models : []));
</script>

<template>
  <article class="recall">
    <p class="recall-head">
      <span class="recall-tag">
        <AppIcon name="triangle" :size="18" />
        {{ t('recall.tag') }}
      </span>
      <span class="recall-source">{{
        recall.source === 'eu' ? 'EU Safety Gate' : 'NHTSA (USA)'
      }}</span>
      <time class="time" :datetime="recall.date">{{ formatDate(recall.date, locale) }}</time>
    </p>
    <component :is="heading" class="recall-title">{{ recallTitle(recall) }}</component>
    <p v-if="match" class="recall-match" :class="`is-${match}`">
      {{ t(match === 'match' ? 'garage.matchSure' : 'garage.matchPossible') }}
    </p>
    <p v-if="recall.advisory?.length" class="recall-advisory">
      <template v-for="advice in recall.advisory" :key="advice"
        >{{ t(`recall.${advice}`) }}
      </template>
    </p>
    <dl class="recall-facts">
      <template v-if="content.text.product">
        <dt>{{ t('recall.product') }}</dt>
        <dd :lang="otherLang">{{ content.text.product }}</dd>
      </template>
      <template v-if="recall.production">
        <dt>{{ t('recall.production') }}</dt>
        <dd>{{ recall.production }}</dd>
      </template>
      <template v-if="usModels.length">
        <dt>{{ t('recall.models') }}</dt>
        <dd>
          {{ usModels.slice(0, 8).map(modelLabel).join(', ')
          }}<template v-if="usModels.length > 8">, +{{ usModels.length - 8 }}</template>
        </dd>
      </template>
      <template v-if="recall.level">
        <dt>{{ t('recall.level') }}</dt>
        <dd :lang="locale !== 'en' ? 'en' : undefined">{{ recall.level }}</dd>
      </template>
      <template v-if="recall.country">
        <dt>{{ t('recall.country') }}</dt>
        <dd lang="en">{{ recall.country }}</dd>
      </template>
      <template v-if="recall.units">
        <dt>{{ t('recall.units') }}</dt>
        <dd>{{ formatNumber(recall.units, locale) }}</dd>
      </template>
    </dl>
    <p class="recall-hazard" :lang="otherLang">{{ content.text.hazard }}</p>
    <p v-if="content.text.consequence" class="recall-hazard" :lang="otherLang">
      {{ content.text.consequence }}
    </p>
    <details class="recall-remedy">
      <summary>{{ t('recall.remedy') }}</summary>
      <p :lang="otherLang">{{ content.text.remedy || t('recall.noRemedy') }}</p>
    </details>
    <p class="recall-link">
      <a rel="noopener noreferrer" :href="safeHref(recall.url, EU_FALLBACK, { hosts: EU_HOSTS })"
        >{{ t(recall.source === 'eu' ? 'recall.officialEu' : 'recall.officialUs')
        }}<span class="sr-only">: {{ recallTitle(recall) }}</span></a
      >
      <span v-if="otherLang" class="muted recall-lang-note">{{ t('recall.englishOnly') }}</span>
    </p>
  </article>
</template>

<style scoped>
.recall {
  display: grid;
  gap: 0.6rem;
  padding: 1.1rem 1.2rem 1.2rem;
  background: var(--surface);
  border-left: 6px solid var(--recall-solid);
  border-radius: 0 4px 4px 0;
  box-shadow: var(--shadow);
}

.recall-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.9rem;
  font-size: 0.95rem;
}

.recall-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.15rem 0.55rem 0.15rem 0.4rem;
  background: var(--recall-solid);
  color: #fff;
  font-weight: 600;
  border-radius: 3px;
  --triangle-mark: var(--recall-solid);
}

.recall-tag :deep(svg) {
  color: #fff;
}

.recall-source {
  font-weight: 600;
}

.recall-title {
  font-size: 1.55rem;
}

.recall-match {
  font-weight: 600;
}

.recall-match.is-match {
  color: var(--recall);
}

.recall-advisory {
  font-weight: 600;
  color: var(--recall);
}

.recall-facts {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 0.15rem 0.9rem;
  margin: 0;
  font-size: 0.95rem;
}

.recall-facts dt {
  color: var(--ink-soft);
}

.recall-facts dd {
  margin: 0;
}

.recall-hazard {
  max-width: 72ch;
}

.recall-remedy summary {
  cursor: pointer;
  font-weight: 600;
  min-height: 32px;
  display: list-item;
}

.recall-remedy p {
  margin-top: 0.4rem;
  white-space: pre-line;
  max-width: 72ch;
}

.recall-link {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  align-items: baseline;
}

.recall-lang-note {
  font-size: 0.9rem;
}

@media (max-width: 599px) {
  .recall-facts {
    grid-template-columns: 1fr;
  }
  .recall-facts dd {
    margin-bottom: 0.35rem;
  }
}
</style>
