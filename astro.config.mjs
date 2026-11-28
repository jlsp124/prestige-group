import { defineConfig } from 'astro/config';

const previewOrigin = 'http://localhost:4321';
const site = new URL(process.env.PRESTIGE_SITE_URL || previewOrigin);

if (!['http:', 'https:'].includes(site.protocol) || site.href !== site.origin + '/') {
  throw new Error('PRESTIGE_SITE_URL must be a web origin without a path, query or fragment.');
}

export default defineConfig({
  site: site.origin,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  build: { format: 'directory', inlineStylesheets: 'never' },
  server: { host: '127.0.0.1', port: 4321 },
});
