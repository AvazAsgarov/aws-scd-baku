import { defineConfig } from 'astro/config';

// The address of the site is in src/data/event.ts
export default defineConfig({
  // /rules, not /rules/ : the addresses people already shared keep working
  trailingSlash: 'never',
  // the styles travel inside the page, so the first picture does not wait for a second answer of the server
  build: { format: 'file', inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  // The newest targets make the CSS minifier write a scroll timeline into `animation`, which browsers refuse
  vite: { build: { cssTarget: ['chrome111', 'safari16.4', 'firefox114'] } },
});
