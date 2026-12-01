// @ts-check
import { defineConfig } from 'astro/config';
import codeTheme from './src/lib/code-theme.mjs';

// stuntcam.dev: static HTML, one folder per page (/docs/commands/index.html), no client framework.
export default defineConfig({
  site: 'https://stuntcam.dev',
  trailingSlash: 'always',
  build: { format: 'directory' },
  markdown: {
    shikiConfig: { theme: codeTheme, wrap: false },
  },
});
