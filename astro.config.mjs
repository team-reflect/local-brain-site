import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://local-brain-site.vercel.app',
  adapter: vercel(),
  devToolbar: { enabled: false },
});
