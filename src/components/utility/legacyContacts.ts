export const legacyContacts = [
  {
    id: 'hewberry',
    name: 'Hewberry Alarms',
    location: 'Vernon, B.C.',
    shortWork: 'Security systems',
    work: 'Alarm systems, video surveillance and access control',
    description: 'Hewberry installs alarms, cameras and door access systems. Ask about wiring before the walls close up on a new build or renovation.',
    phone: '778-475-4320',
    telephone: '+17784754320',
    providerUrl: 'https://www.hewberryalarms.ca/contact/',
    providerLabel: 'View Hewberry contact details',
    servicePath: '/security/',
    serviceLabel: 'View security systems',
  },
  {
    id: 'prestige-monitoring',
    name: 'Prestige Monitoring Station',
    location: 'Kamloops, B.C.',
    work: 'Home and business monitoring',
    shortWork: 'Alarm monitoring',
    description: 'Operators in Kamloops monitor home and business alarms around the clock. They can check camera views when a signal comes in.',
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
    shortWork: 'Answering and check-ins',
    description: 'Operators answer business calls, send messages by text or email and make scheduled calls to people working alone.',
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
    shortWork: 'Answering and worker safety',
    description: 'The Regina team answers calls and checks in with workers. It also handles equipment alerts and calls from elevator emergency phones.',
    phone: '306-781-7111',
    telephone: '+13067817111',
    providerUrl: 'https://amtrak365.com/amtrak-communications-regina/',
    providerLabel: 'View Amtrak contact details',
    servicePath: '/worker-safety/',
    serviceLabel: 'View workforce safety',
  },
];

// Published by Amtrak. Direct links await confirmation of the HTTPS certificate.
export const clientLogin = 'https://login.fourstarcommunications.com/infinityweb/';
export type LegacyContact = typeof legacyContacts[number];

// Use Amtrak’s public site for the
// published navigation while the provider verifies the portal certificate.
export const clientLoginHelp = 'https://amtrak365.com/';
