/*
 * State kept in localStorage on this device only: the garage, the makes a
 * reader follows and the recalls already seen. Nothing is sent anywhere. The
 * value is read after mounting, so the prerendered page and the first render
 * in the browser stay identical, and a blocked storage simply starts empty.
 */

export function useStoredState<T>(key: string, initial: () => T) {
  const state = useState<T>(`stored:${key}`, initial);
  const ready = useState<boolean>(`stored-ready:${key}`, () => false);

  if (import.meta.client) {
    onMounted(() => {
      if (ready.value) return;
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) state.value = JSON.parse(raw) as T;
      } catch {
        state.value = initial();
      }
      ready.value = true;
      watch(
        state,
        (value) => {
          try {
            window.localStorage.setItem(key, JSON.stringify(value));
          } catch {
            return;
          }
        },
        { deep: true },
      );
    });
  }
  return { state, ready };
}
