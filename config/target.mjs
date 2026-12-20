import { isIP } from 'node:net';

export function targetFor(env) {
  const mode = env.PRESTIGE_INDEXING || 'preview';
  if (!['preview', 'production'].includes(mode)) {
    throw new Error('PRESTIGE_INDEXING must be preview or production.');
  }
  if (mode === 'preview') {
    return { site:'http://127.0.0.1:4321', indexable:false, outDir:'./dist' };
  }

  // An origin by itself never opts the preview into public discovery.
  const raw = env.PRESTIGE_SITE_URL;
  if (!raw || !URL.canParse(raw)) throw new Error('The production build needs PRESTIGE_SITE_URL.');
  const url = new URL(raw);
  if (url.protocol !== 'https:' || url.port || url.username || url.password ||
      (raw !== url.origin && raw !== url.origin + '/') ||
      !url.hostname.includes('.') || isIP(url.hostname) ||
      /(^|\.)(localhost|local|internal)$|\.$/.test(url.hostname)) {
    throw new Error('Use a plain HTTPS domain without a port, credentials, path, query or fragment.');
  }
  return { site:url.origin, indexable:true, outDir:'./cook/checkpoints/local/release' };
}
