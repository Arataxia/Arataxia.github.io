import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://arataxia.github.io',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
