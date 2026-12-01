/*
 * The v-reveal directive: an element fades and slides up by a few pixels the
 * first time it scrolls into view (IntersectionObserver, transform and opacity
 * only, 300 ms). Nothing is hidden before the script runs, and nothing moves
 * when the reader prefers reduced motion. Server-side the directive renders
 * nothing special, so the prerendered page is fully visible without JavaScript.
 */

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    mounted(el: HTMLElement) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < innerHeight && rect.bottom > 0) return;
      el.classList.add('reveal');
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          el.classList.add('reveal-in');
          observer.disconnect();
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      observer.observe(el);
    },
    getSSRProps: () => ({}),
  });
});
