import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://mylocalbrain.app',
  adapter: vercel(),
  devToolbar: { enabled: false },
});
