/*
 * The garage: the reader's cars, the makes they follow, and which matching
 * recalls they have already seen. The badge in the header counts matching
 * recalls that are not marked as seen; opening the garage marks them seen.
 * The recall files are only downloaded when the garage holds at least one car.
 */

import type { GarageCar, RecallMatch } from '#shared/match';
import { matchGarage } from '#shared/match';
import type { RecallSnapshot } from '#shared/types';

export function useGarage() {
  const { state: cars, ready } = useStoredState<GarageCar[]>('revline.garage', () => []);
  const { state: seen } = useStoredState<string[]>('revline.seen', () => []);
  const eu = useSnapshot<RecallSnapshot>('recalls-eu.json', { auto: false });
  const us = useSnapshot<RecallSnapshot>('recalls-us.json', { auto: false });

  function loadRecalls() {
    return Promise.all([eu.load(), us.load()]);
  }

  const allRecalls = computed(() => [
    ...(eu.data.value?.items ?? []),
    ...(us.data.value?.items ?? []),
  ]);
  const loaded = computed(() => Boolean(eu.data.value && us.data.value));

  const matches = computed<Record<string, RecallMatch[]>>(() =>
    Object.fromEntries(cars.value.map((car) => [car.id, matchGarage(car, allRecalls.value)])),
  );

  const unseen = computed(() => {
    const ids = new Set(
      Object.values(matches.value).flatMap((list) => list.map((m) => m.recall.id)),
    );
    return [...ids].filter((id) => !seen.value.includes(id));
  });

  function addCar(car: Omit<GarageCar, 'id'>) {
    const id = `${car.make}-${Date.now().toString(36)}`;
    cars.value = [...cars.value, { ...car, id }];
  }

  function setService(id: string, service: string | undefined) {
    cars.value = cars.value.map((car) => (car.id === id ? { ...car, service } : car));
  }

  function removeCar(id: string) {
    cars.value = cars.value.filter((car) => car.id !== id);
  }

  function markSeen() {
    const ids = Object.values(matches.value).flatMap((list) => list.map((m) => m.recall.id));
    seen.value = [...new Set([...seen.value, ...ids])];
  }

  return {
    cars,
    ready,
    matches,
    unseen,
    loaded,
    addCar,
    setService,
    removeCar,
    markSeen,
    loadRecalls,
    eu,
    us,
  };
}
