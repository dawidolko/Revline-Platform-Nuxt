/*
 * UnoCSS setup: the Wind preset for layout utilities, with the colour names
 * pointing at the CSS custom properties in src/assets/css/main.css, so one
 * utility class follows the light and the dark theme without a dark: variant.
 */

import { defineConfig, presetWind3 } from 'unocss';

export default defineConfig({
  presets: [presetWind3()],
  theme: {
    colors: {
      bg: 'var(--bg)',
      surface: 'var(--surface)',
      ink: 'var(--ink)',
      soft: 'var(--ink-soft)',
      line: 'var(--line)',
      signal: 'var(--signal)',
      recall: 'var(--recall)',
    },
    breakpoints: {
      sm: '600px',
      md: '820px',
      lg: '1080px',
    },
  },
  shortcuts: {
    wrap: 'mx-auto w-full max-w-[1240px] px-4 md:px-8',
  },
});
