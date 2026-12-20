import { marketContacts } from './market-contacts';
import { answeringPages } from './answering';
import { servicePages } from './services';
import type { Division, SiteLink } from './schema';

export const divisions: Record<Division, SiteLink> = {
  security: { label: 'Security systems', href: '/security/' },
  monitoring: { label: 'Alarm and video monitoring', href: '/monitoring/' },
  answering: { label: 'Telephone answering', href: '/answering/' },
  safety: { label: 'Workforce safety', href: '/worker-safety/' },
};

export const detailPages = [...servicePages, ...answeringPages];

export const pagePaths = [
  '/',
  ...detailPages.map((page) => page.path),
  '/contact/',
  '/our-companies/',
  '/quote/',
  '/support/',
];

export function serviceFor(path: string) {
  return (Object.keys(divisions) as Division[]).find(key => path.startsWith(divisions[key].href));
}

export function quoteFor(path: string) {
  const market = marketContacts.find(contact=>contact.path===path);
  if (market) return '/quote/?service=answering&market=' + market.slug;
  if (path==='/worker-safety/industrial-monitoring/') return '/quote/?service=equipment';
  const service = serviceFor(path);
  return service ? '/quote/?service=' + service : '/quote/';
}
