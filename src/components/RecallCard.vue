<!--
  One recall, laid out like a service bulletin: a side strip with the red
  recall tag (red is used for nothing else on the site), the date, the
  registry and the notifying country; then the make and models, a spec strip
  of facts in the reader's language, the hazard, the remedy behind a
  disclosure and a link to the official notice. A text the registry publishes
  only in English (NHTSA) keeps lang="en" and an EN badge with a Polish label,
  and is never machine translated. In the garage the card also says whether
  the car matches for sure (NHTSA lists model years) or only possibly.
-->
<script setup lang="ts">
import {
  EU_RECALL_HOSTS as EU_HOSTS,
  SAFETY_GATE_FALLBACK as EU_FALLBACK,
  safeHref,
} from '#shared/safe-url';
import { productionPeriods } from '#shared/production';
import type { MatchKind } from '#shared/match';
import type { Recall } from '#shared/types';

const props = defineProps<{ recall: Recall; match?: MatchKind; headingLevel?: 2 | 3 | 4 }>();
const { t, locale } = useI18n();
const terms = useRecallTerms();
const content = computed(() => recallText(props.recall, locale.value));
const otherLang = computed(() =>
  content.value.lang !== locale.value ? content.value.lang : undefined,
);
const heading = computed(() => `h${props.headingLevel ?? 3}`);
const usModels = computed(() => (props.recall.source === 'us' ? props.recall.models : []));
const level = computed(() => terms.level(props.recall));
const country = computed(() => terms.country(props.recall));
const components = computed(() => terms.components(props.recall));
const periods = computed(() => [...new Set(productionPeriods(props.recall.production ?? ''))]);
const serious = computed(() => /serious/i.test(props.recall.level ?? ''));
</script>

<template>
  <article class="recall" :class="{ 'recall-original': otherLang }">
    <div class="recall-side">
      <span class="recall-tag">
        <AppIcon name="triangle" :size="18" />
        {{ t('recall.tag') }}
      </span>
      <time class="recall-date" :datetime="recall.date">{{ formatDate(recall.date, locale) }}</time>
      <span class="recall-source">{{
        recall.source === 'eu' ? 'EU Safety Gate' : t('recall.usRegistry')
      }}</span>
      <span v-if="country" class="recall-country">
        {{ t('recall.country') }}:
        <span :lang="country.lang">{{ country.text }}</span>
      </span>
    </div>

    <div class="recall-main">
      <component :is="heading" class="recall-title">{{ recallTitle(recall) }}</component>
      <p v-if="match" class="recall-match" :class="`is-${match}`">
        {{ t(match === 'match' ? 'garage.matchSure' : 'garage.matchPossible') }}
      </p>
      <p v-if="recall.advisory?.length" class="recall-advisory">
        <template v-for="advice in recall.advisory" :key="advice"
          >{{ t(`recall.${advice}`) }}
        </template>
      </p>

      <dl class="recall-specs">
        <div v-if="level" class="spec" :class="{ 'spec-serious': serious }">
          <dt>{{ t('recall.level') }}</dt>
          <dd :lang="level.lang">{{ level.text }}</dd>
        </div>
        <div v-if="components.length" class="spec spec-wide">
          <dt>{{ t('recall.components') }}</dt>
          <dd>
            <template v-for="(part, index) in components.slice(0, 3)" :key="part.text"
              ><span :lang="part.lang">{{ part.text }}</span
              ><template v-if="index < Math.min(components.length, 3) - 1">, </template></template
            ><template v-if="components.length > 3">, +{{ components.length - 3 }}</template>
          </dd>
        </div>
        <div v-else-if="content.text.product" class="spec">
          <dt>{{ t('recall.product') }}</dt>
          <dd :lang="otherLang">{{ content.text.product }}</dd>
        </div>
        <div v-if="recall.production" class="spec">
          <dt>{{ t('recall.production') }}</dt>
          <dd>
            <span v-for="period in periods" :key="period" class="spec-period">{{ period }}</span>
          </dd>
        </div>
        <div v-if="recall.units" class="spec">
          <dt>{{ t('recall.units') }}</dt>
          <dd>{{ formatNumber(recall.units, locale) }}</dd>
        </div>
        <div v-if="usModels.length" class="spec spec-wide">
          <dt>{{ t('recall.models') }}</dt>
          <dd>
            {{ usModels.slice(0, 6).map(modelLabel).join(', ')
            }}<template v-if="usModels.length > 6">, +{{ usModels.length - 6 }}</template>
          </dd>
        </div>
      </dl>

      <p v-if="otherLang" class="recall-lang">
        <span class="lang-badge" aria-hidden="true">EN</span>
        {{ t('recall.englishOnly') }}
      </p>
      <div class="recall-text" :lang="otherLang">
        <p class="recall-hazard">{{ content.text.hazard }}</p>
        <p v-if="content.text.consequence" class="recall-hazard">
          {{ content.text.consequence }}
        </p>
      </div>

      <div class="recall-foot">
        <details class="recall-remedy">
          <summary>{{ t('recall.remedy') }}</summary>
          <p :lang="content.text.remedy ? otherLang : undefined">
            {{ content.text.remedy || t('recall.noRemedy') }}
          </p>
        </details>
        <a
          class="recall-link"
          rel="noopener noreferrer"
          :href="safeHref(recall.url, EU_FALLBACK, { hosts: EU_HOSTS })"
          >{{ t(recall.source === 'eu' ? 'recall.officialEu' : 'recall.officialUs')
          }}<span class="sr-only">: {{ recallTitle(recall) }}</span></a
        >
      </div>
    </div>
  </article>
</template>

<style scoped>
.recall {
  display: grid;
  gap: 0.9rem 1.5rem;
  padding: 1.15rem 1.25rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-left: 6px solid var(--recall-solid);
  border-radius: 4px 10px 10px 4px;
  box-shadow: var(--shadow-card);
}

@media (min-width: 820px) {
  .recall {
    grid-template-columns: 11.5rem minmax(0, 1fr);
    padding: 1.35rem 1.5rem;
  }
  .recall-side {
    flex-direction: column;
    align-items: flex-start;
    padding-right: 1.25rem;
    border-right: 1px dashed var(--line);
  }
}

.recall-side {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.9rem;
  font-size: 0.92rem;
  color: var(--ink-soft);
}

.recall-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.2rem 0.6rem 0.2rem 0.45rem;
  background: var(--recall-solid);
  color: #fff;
  font-weight: 700;
  font-size: 0.88rem;
  border-radius: 4px;
  --triangle-mark: var(--recall-solid);
}

.recall-tag :deep(svg) {
  color: #fff;
}

.recall-date {
  font:
    700 1.02rem/1.25 var(--font-text),
    sans-serif;
  color: var(--ink);
}

.recall-source {
  font-weight: 600;
  color: var(--ink);
}

.recall-main {
  display: grid;
  gap: 0.75rem;
  min-width: 0;
}

.recall-title {
  font-family: var(--font-display), sans-serif;
  font-weight: 800;
  font-size: clamp(1.2rem, 2.2vw, 1.45rem);
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.recall-match {
  font-weight: 600;
}

.recall-match.is-match,
.recall-advisory {
  font-weight: 600;
  color: var(--recall);
}

.recall-specs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
  gap: 1px;
  margin: 0;
  background: var(--line);
  border: 1px solid var(--line);
  border-radius: 8px;
  overflow: hidden;
}

.spec {
  display: grid;
  align-content: start;
  gap: 0.1rem;
  padding: 0.5rem 0.75rem;
  background: var(--surface-2);
}

.spec-wide {
  grid-column: 1 / -1;
}

@media (max-width: 599px) {
  .spec:not(.spec-wide):last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}

.spec dt {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--ink-soft);
}

.spec dd {
  margin: 0;
  font-weight: 600;
  font-size: 0.95rem;
  overflow-wrap: anywhere;
}

.spec-period {
  display: block;
}

.spec-serious dd {
  color: var(--recall);
}

.recall-lang {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: var(--ink-soft);
}

.recall-text {
  display: grid;
  gap: 0.5rem;
}

.recall-hazard {
  max-width: 75ch;
}

.recall-original .recall-text {
  padding-left: 0.85rem;
  border-left: 3px solid var(--line);
}

.recall-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  padding-top: 0.65rem;
  border-top: 1px solid var(--line);
}

.recall-remedy {
  flex: 1 1 20rem;
}

.recall-remedy summary {
  min-height: 32px;
  padding-top: 0.2rem;
  font-weight: 600;
  cursor: pointer;
}

.recall-remedy p {
  margin-top: 0.4rem;
  white-space: pre-line;
  max-width: 72ch;
}

.recall-link {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  font-weight: 600;
}
</style>
