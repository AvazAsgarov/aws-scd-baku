import { defineConfig } from 'astro/config';

// The address of the site is in src/data/event.ts
export default defineConfig({
  // /rules, not /rules/ : the addresses people already shared keep working
  trailingSlash: 'never',
  build: { format: 'file' },
  devToolbar: { enabled: false },
  // The newest targets make the CSS minifier write a scroll timeline into `animation`, which browsers refuse
  vite: { build: { cssTarget: ['chrome111', 'safari16.4', 'firefox114'] } },
});
