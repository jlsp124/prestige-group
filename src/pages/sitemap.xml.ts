import type { APIRoute } from 'astro';
import { pagePaths } from '../content/site';

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
  })[character] ?? character);
}

export const GET: APIRoute = ({ site, url }) => {
  const origin = site ?? url;
  const entries = [...pagePaths].sort().map((path) => (
    `  <url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`
  ));
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=UTF-8' } });
};
