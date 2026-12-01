/*
 * The licensed photographs in public/img/ and where each one is used. Every
 * photo is CC0 (see public/credits.json). The pool is the set that stands in
 * for a make page or a section strip: `photoFor` picks one by the make's slug,
 * so a page always shows the same picture and two makes seldom share it.
 */

export interface Photo {
  name: string;
  position?: string;
}

export const PHOTOS = {
  hero: { name: 'hero-night-highway', position: '50% 55%' },
  garage: { name: 'garage-hero', position: '50% 60%' },
  garageTeaser: { name: 'garage-dashboard', position: '50% 50%' },
  calendarTeaser: { name: 'calendar-expressway', position: '50% 50%' },
  closing: { name: 'closing-fog', position: '70% 60%' },
  recalls: { name: 'tail-light', position: '50% 50%' },
  news: { name: 'traffic-headlights', position: '50% 45%' },
  makes: { name: 'retro-showroom', position: '50% 55%' },
  calendar: { name: 'calendar-expressway', position: '50% 60%' },
  sources: { name: 'night-road-lights', position: '50% 55%' },
} satisfies Record<string, Photo>;

export const POOL: Photo[] = [
  { name: 'road-banff', position: '50% 70%' },
  { name: 'offroad-snow', position: '50% 55%' },
  { name: 'window-mountains', position: '50% 50%' },
  { name: 'night-road-lights', position: '50% 55%' },
  { name: 'orange-classic', position: '50% 60%' },
  { name: 'evening-drive', position: '50% 55%' },
  { name: 'golden-road', position: '50% 55%' },
  { name: 'classic-sl', position: '60% 50%' },
];

export function photoFor(key: string): Photo {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return POOL[hash % POOL.length] as Photo;
}
