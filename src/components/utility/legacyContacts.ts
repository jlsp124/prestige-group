export const legacyContacts = [
  {
    id: 'hewberry',
    name: 'Hewberry Alarms',
    location: 'Vernon, B.C.',
    work: 'Alarm systems, video surveillance and access control',
    description: 'Installs alarms, cameras and door access systems in Vernon. The team also handles prewiring for construction.',
    phone: '778-475-4320',
    telephone: '+17784754320',
    providerUrl: 'https://business.vernonchamber.ca/list/member/hewberry-alarms-ltd-prestige-monitoring-station-inc-1700',
    providerLabel: 'View Chamber listing',
    servicePath: '/security/',
    serviceLabel: 'View security systems',
  },
  {
    id: 'prestige-monitoring',
    name: 'Prestige Monitoring Station',
    location: 'Kamloops, B.C.',
    work: 'Home and business monitoring',
    description: 'The Kamloops station offers alarm monitoring and video verification for homes and businesses.',
    phone: '250-374-0916',
    telephone: '+12503740916',
    providerUrl: 'https://prestigemonitoring.com/contact-us/',
    providerLabel: 'View monitoring contact details',
    servicePath: '/monitoring/',
    serviceLabel: 'View monitoring services',
  },
  {
    id: 'four-star',
    name: 'Four Star Communications',
    location: 'Kamloops, B.C.',
    work: 'Telephone answering, call handling and worker check-ins',
    description: 'The Kamloops team answers calls, takes messages and provides check-in services for people working alone.',
    phone: '250-374-4584',
    telephone: '+12503744584',
    providerUrl: 'https://fourstarcommunications.com/contact-us/',
    providerLabel: 'View Four Star contact details',
    servicePath: '/answering/',
    serviceLabel: 'View answering services',
  },
  {
    id: 'amtrak',
    name: 'Amtrak Communications',
    location: 'Regina, Sask.',
    work: 'Answering, equipment monitoring and worker safety',
    description: 'The Regina team offers telephone answering, worker check-ins and monitoring for equipment and elevator emergency phones.',
    phone: '306-781-7111',
    telephone: '+13067817111',
    providerUrl: 'https://amtrak365.com/amtrak-communications-regina/',
    providerLabel: 'View Amtrak contact details',
    servicePath: '/worker-safety/',
    serviceLabel: 'View workforce safety services',
  },
];

// Published by Amtrak. Direct links await confirmation of the HTTPS certificate.
export const clientLogin = 'https://login.fourstarcommunications.com/infinityweb/';
export type LegacyContact = typeof legacyContacts[number];

// Use Amtrak’s public site for the
// published navigation while the provider verifies the portal certificate.
export const clientLoginHelp = 'https://amtrak365.com/';
