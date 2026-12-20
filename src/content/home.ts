import type { Division, ImageKey } from './schema';

// The evidence key in research/optical-business.md applies to these editorial examples.
// An illustration describes a possible plan. It never reports a customer's event.
export const opening = {
  title: 'Security systems & live answering',
  description: 'Find a team to install alarms and cameras, monitor your property, answer calls or check in on staff working alone.',
};

export const serviceIndex: { division: Division; summary: string; image: ImageKey }[] = [
  { division: 'security', summary: 'Install an alarm, see who’s at the door or give staff access to a building.', image: 'equipment' },
  { division: 'monitoring', summary: 'Have an operator check alarm signals and review video from connected cameras.', image: 'station' },
  { division: 'answering', summary: 'Give callers a person to speak to after hours or when your line is busy.', image: 'operator' },
  { division: 'safety', summary: 'Schedule check-ins and decide who gets a call if a worker misses one.', image: 'worksite' },
];

export const afterHours = [
  { title: 'A tenant calls', body: 'The office is closed. A tenant calls the building manager’s usual number to report water coming through the ceiling.' },
  { title: 'An operator answers', body: 'The manager has forwarded the line to an answering service. The operator asks for the building, suite number and a way to reach the tenant.' },
  { title: 'The call goes to maintenance', body: 'Following the manager’s instructions, the operator puts the tenant through to the person on duty. Routine repair requests go to the office by email.' },
];

export const settings = [
  { label: 'Home', image: 'property', heading: 'The heat goes out while you’re away', body: 'A sensor can alert the monitoring station when the temperature drops. Let the operator know who has a key and can check the house.', href: '/monitoring/fire-flood/', action: 'Temperature alarms' },
  { label: 'Business', image: 'day', heading: 'A delivery after closing', body: 'A wide view shows a truck arriving. A closer view helps you see who came through the door. Plan each camera around the question it needs to answer.', href: '/security/video-surveillance/', action: 'Security cameras' },
  { label: 'Job site', image: 'field', heading: 'A technician out on a call', body: 'If a technician visits a site alone, agree on when they’ll check in and who should hear from the operator if they miss a call.', href: '/worker-safety/', action: 'Worker check-ins' },
] as const;

export const commonQuestions = [
  { question: 'Can I keep my existing alarm?', answer: 'It depends on the panel, sensors and how the system sends signals. If you know the model, have it handy when you call. The Kamloops station can discuss a switch and arrange for a technician to check the equipment.', href: '/monitoring/alarm-monitoring/', label: 'Connecting an existing system' },
  { question: 'Who installs the equipment and who monitors it?', answer: 'Hewberry Alarms in Vernon installs alarms, cameras and door access systems. Prestige Monitoring Station in Kamloops receives alarm signals. Ask about monitoring while you plan the installation so the installer can check the connection.', href: '/our-companies/', label: 'Meet the service teams' },
  { question: 'Is service available where I live?', answer: 'Prestige Monitoring Station lists the B.C. Southern Interior and the Okanagan Valley for alarm monitoring. Call Hewberry with your town for installation enquiries. For telephone answering, look up your city or provider.', href: '/answering/locations/', label: 'Find telephone answering' },
  { question: 'What should I have ready for a quote?', answer: 'For a property, start with your town, the type of building and any equipment you have. For answering or check-ins, bring your hours and an idea of how often you need help. The provider can confirm coverage and pricing.', href: '/quote/', label: 'Prepare for a quote' },
  { question: 'I already have service. Who should I call?', answer: 'Look for a company name on your bill. You can search by that name, your city or a phone number. For help signing in, the support page lists the answering teams you can call.', href: '/support/', label: 'Find customer support' },
];
