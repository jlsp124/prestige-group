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
