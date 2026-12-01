/*
 * Pagination state for one long list: the current page and the page size,
 * kept in the address (?page=2&size=25, or a prefixed pair when a page holds
 * two lists) so a page of results can be linked. The values are read after
 * mounting, so the prerendered page and the first client render agree. Changing
 * a filter should call `reset` to return to page one.
 */

export const PAGE_SIZES = [10, 25, 50] as const;

export function usePagination(total: Ref<number>, prefix = '', defaultSize = 25) {
  const route = useRoute();
  const router = useRouter();
  const page = ref(1);
  const size = ref(defaultSize);
  const pageKey = `${prefix}page`;
  const sizeKey = `${prefix}size`;

  const pages = computed(() => Math.max(1, Math.ceil(total.value / size.value)));
  const from = computed(() => (total.value === 0 ? 0 : (page.value - 1) * size.value + 1));
  const to = computed(() => Math.min(page.value * size.value, total.value));

  function sync() {
    const query = Object.fromEntries(
      Object.entries(route.query).filter(([key]) => key !== pageKey && key !== sizeKey),
    );
    if (page.value > 1) query[pageKey] = String(page.value);
    if (size.value !== defaultSize) query[sizeKey] = String(size.value);
    router.replace({ query });
  }

  function setPage(value: number) {
    page.value = Math.min(Math.max(1, value), pages.value);
    sync();
  }

  function setSize(value: number) {
    size.value = value;
    page.value = 1;
    sync();
  }

  function reset() {
    if (page.value === 1) return;
    page.value = 1;
    sync();
  }

  onMounted(() => {
    const wantedSize = Number(route.query[sizeKey]);
    if ((PAGE_SIZES as readonly number[]).includes(wantedSize)) size.value = wantedSize;
    const wantedPage = Number(route.query[pageKey]);
    if (Number.isInteger(wantedPage) && wantedPage > 1) page.value = wantedPage;
  });

  watch(pages, (count) => {
    if (page.value > count) page.value = count;
  });

  function slice<T>(items: T[]): T[] {
    return items.slice((page.value - 1) * size.value, page.value * size.value);
  }

  return { page, size, pages, from, to, setPage, setSize, reset, slice };
}
