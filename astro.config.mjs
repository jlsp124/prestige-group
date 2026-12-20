import { defineConfig } from 'astro/config';
import { targetFor } from './config/target.mjs';

const target = targetFor(process.env);
export default defineConfig({
  site: target.site,
  outDir: target.outDir,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { format: 'directory', inlineStylesheets: 'never' },
  server: { host: '127.0.0.1', port: 4321 },
  vite: { define: { __PRESTIGE_INDEXABLE__: JSON.stringify(target.indexable) } },
});
