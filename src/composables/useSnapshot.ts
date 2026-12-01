/*
 * Loads a full snapshot from /data/ in the browser, once per visit, for the
 * parts of the site that filter or match on the whole data set (the news
 * filters, the recall search and the garage). Prerendered pages already show
 * the newest slice, so nothing is missing while this loads.
 */

export type SnapshotName = 'news.json' | 'recalls-eu.json' | 'recalls-us.json';

const pending = new Map<string, Promise<unknown>>();

export function useSnapshot<T>(name: SnapshotName, options: { auto?: boolean } = {}) {
  const data = useState<T | null>(`snapshot:${name}`, () => null);
  const failed = useState<boolean>(`snapshot-failed:${name}`, () => false);

  async function load(): Promise<T | null> {
    if (data.value) return data.value;
    if (!pending.has(name)) {
      pending.set(
        name,
        $fetch<T>(`/data/${name}`).catch(() => {
          pending.delete(name);
          failed.value = true;
          return null;
        }),
      );
    }
    const value = (await pending.get(name)) as T | null;
    if (value) data.value = value;
    return value;
  }

  if (import.meta.client && options.auto !== false) onMounted(load);
  return { data, failed, load };
}
