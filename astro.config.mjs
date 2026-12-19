import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  // The canonical address and the sharing image's are built from it.
  site: 'https://www.sergiorodriguezgundin.dev',
  integrations: [
    tailwind({
      applyBaseStyles: false,
    }),
  ],
  output: 'static',
});
