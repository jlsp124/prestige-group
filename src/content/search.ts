import { legacyContacts, type LegacyContact } from '../components/utility/legacyContacts';
import { answeringMarkets } from './answering';
import { shareLines } from './shares';
import { detailPages, divisions, pagePaths, serviceFor } from './site';

const directory = '/answering/locations/';
const name = 'Prestige Group';

// Plain-language page titles can be more specific than the shorter visible headings.
const topicTitles: Record<string, string> = {
  '/': 'Prestige Group | Security, monitoring and live answering',
  '/security/': 'Security systems and installation in Vernon',
  '/security/video-surveillance/': 'Security cameras for homes and businesses',
  '/security/access-control/': 'Door access control for buildings',
  '/monitoring/alarm-monitoring/': 'Home and business alarm monitoring',
  '/answering/': 'Live telephone answering and after-hours calls',
  '/worker-safety/': 'Workforce safety and check-ins for lone workers',
  '/support/': 'Customer support and client login help',
  '/contact/': 'Contact a service team',
  '/our-companies/': 'Our companies and service teams',
  '/quote/': 'Get a quote by phone or plan your request',
};
const shareFor = (path:string): keyof typeof shareLines => {
  if (path.startsWith(directory)) return 'locations';
  if (path === '/support/') return 'support';
  return serviceFor(path) ?? 'group';
};

export function searchPage(site:URL, path:string, title:string, description:string) {
  const absolute = (pathname:string) => new URL(pathname,site).href;
  const known = pagePaths.includes(path);
  const address = known ? absolute(path) : undefined;
  const market = path.startsWith(directory)
    ? answeringMarkets.find(m => path === directory + m.slug + '/') : undefined;
  const localName = market?.legacyName;
  const topic = market && localName
    ? (localName.includes(market.city) ? localName : /answering/i.test(localName) ? localName + ' in ' + market.city : market.city + ' answering | ' + localName)
    : topicTitles[path];
  const fullTitle = path === '/' ? topicTitles['/'] : (topic ?? title) + ' | ' + name;
  const card = shareFor(path);
  const image = absolute('/share/' + card + '.jpg');
  const alt = name + ' — ' + shareLines[card].join(' ') + ' beside curved glass with a red reflection.';
  if (!address) return {fullTitle, image, alt};

  const provider = (contact:LegacyContact) => ({
    '@type':'Organization',
    '@id':absolute('/our-companies/#' + contact.id),
    name:contact.name,
    telephone:contact.telephone,
    location:{ '@type':'Place', name:contact.location },
  });
  const record = detailPages.find(p => p.path === path);
  const division = record && divisions[record.division];
  const hasService = record && division && !path.startsWith(directory);
  const graph: object[] = [];
  if (path === '/') {
    graph.push({
      '@type':'Organization',
      '@id':absolute('/#organization'),
      name,
      url:address,
      logo:absolute('/share/shield.png'),
    }, {
      '@type':'WebSite',
      '@id':absolute('/#website'),
      name,
      url:address,
      inLanguage:'en-CA',
      publisher:{ '@id':absolute('/#organization') },
    });
  }
  // Mark only service pages with a visible, verified provider. A directory
  // entry is neither a branch office nor evidence of a corporate relationship.
  if (hasService) {
    const providers = legacyContacts.filter(item => item.servicePath === division.href ||
      (record.division === 'answering' && item.id === 'amtrak') ||
      (path === '/worker-safety/' && item.id === 'four-star'));
    graph.push({
      '@type':'Service', '@id':address+'#service',
      name:path === division.href ? division.label : title,
      url:address, description,
      provider:providers.map(provider),
    });
  }
  const trail: {name:string; item:string}[] = [];
  if (division && record && path !== division.href) {
    trail.push({name:division.label,item:absolute(division.href)});
    if (market) trail.push({name:'Answering locations',item:absolute(directory)});
    trail.push({
      name:market ? 'Telephone answering in '+market.city : path === directory ? 'Answering locations' : title,
      item:address,
    });
    graph.push({
      '@type':'BreadcrumbList', '@id':address+'#breadcrumb',
      itemListElement:trail.map((entry,i) => ({ '@type':'ListItem', position:i+1, ...entry })),
    });
  }
  const kind = path === '/our-companies/' ? 'AboutPage' : path === '/contact/' ? 'ContactPage'
    : path === directory ? 'CollectionPage' : 'WebPage';
  graph.push({
    '@type':kind, '@id':address+'#webpage',
    url:address, name:fullTitle, inLanguage:'en-CA', description,
    isPartOf:{ '@id':absolute('/#website') },
    ...(hasService && {mainEntity:{ '@id':address+'#service' }}),
    ...(trail.length && {breadcrumb:{ '@id':address+'#breadcrumb' }}),
    ...(kind === 'AboutPage' && {mentions:legacyContacts.map(provider)}),
  });
  const json = JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
  return {fullTitle, address, image, alt, json};
}
