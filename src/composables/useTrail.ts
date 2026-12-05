/*
 * The breadcrumb trail of an inner page: the front page first, then the pages
 * above this one, then the page itself, each with its localised path. The
 * visible breadcrumb in the page banner and the BreadcrumbList JSON-LD both
 * read this one list, so the two always say the same.
 */

export interface Crumb {
  name: string;
  path: string;
}

export function useTrail(items: () => { name: string; to: string }[]) {
  const { t } = useI18n();
  const localePath = useLocalePath();
  return computed<Crumb[]>(() => [
    { name: t('breadcrumb.home'), path: withSlash(localePath('/')) },
    ...items().map((item) => ({ name: item.name, path: withSlash(localePath(item.to)) })),
  ]);
}
