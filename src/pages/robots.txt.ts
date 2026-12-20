import type { APIRoute } from 'astro';

export const GET: APIRoute = ({site}) => {
  const publicReview = import.meta.env.PROD && __PRESTIGE_INDEXABLE__ && site?.protocol === 'https:';
  // Search access and model training are separate decisions.
  const rules = publicReview
    ? ['User-agent: *', 'Allow: /', '', 'User-agent: GPTBot', 'Disallow: /', '',
       'Sitemap: ' + new URL('/sitemap.xml', site).href]
    : ['User-agent: *', 'Disallow: /'];
  return new Response(rules.join('\n') + '\n', {
    headers: { 'Content-Type':'text/plain; charset=utf-8' },
  });
};
