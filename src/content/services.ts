import type { DetailPage } from './schema';

export const servicePages: DetailPage[] = [
  {
    path: '/security/',
    questionTitle: 'Before installation',
    nextStep: 'Ask about installation',
    title: 'Security systems and installation',
    description: 'Hewberry Alarms in Vernon installs alarms, cameras and door access systems for homes and businesses. Ask about prewiring, repairs or an upgrade.',
    lead: 'Hewberry Alarms in Vernon installs alarms, cameras and door access systems for homes and businesses.',
    division: 'security',
    image: 'equipment',
    sections: [
      {
        heading: 'Before the walls close',
        body: 'If you’re building or renovating, take your floor plan to the installer before the electrician starts wiring. A cable for a future camera is easier to run while the wall is open.',
      },
      {
        heading: 'After dark',
        body: 'A wide view of a loading bay and a clear view of a face at a door call for different camera positions. Walk the property after dark to see where the light falls.',
      },
      {
        heading: 'Who needs a key?',
        body: 'List the entrances staff, contractors and tenants use. A stockroom and a common front door may need different schedules.',
      },
    ],
    questions: [
      {
        question: 'Where can I arrange installation?',
        answer: 'Call the Vernon office with the town and type of building. Hewberry can confirm whether an installer can visit your site and discuss the work involved.',
      },
      {
        question: 'What should I have ready for an estimate?',
        answer: 'Start with a floor plan or a list of entrances. Mention the equipment you already have and any dates the installer needs to work around.',
      },
      {
        question: 'Can I arrange monitoring at the same time?',
        answer: 'Yes. Ask which signals the panel can send to the station and what connection it needs. The monitoring team can help you work out who should get each call.',
      },
    ],
    related: [
      { label: 'Alarm systems and prewiring', href: '/security/alarm-systems/' },
      { label: 'Video surveillance', href: '/security/video-surveillance/' },
      { label: 'Access control', href: '/security/access-control/' },
      { label: 'Alarm and video monitoring', href: '/monitoring/' },
    ],
  },
  {
    path: '/security/alarm-systems/',
    questionTitle: 'New and existing alarms',
    nextStep: 'Plan an alarm installation',
    title: 'Alarm systems and prewiring',
    description: 'Talk to Hewberry Alarms in Vernon about a new alarm, wiring for a construction project or changes to an existing system.',
    lead: 'A side door added during a renovation can change what your alarm covers. Hewberry Alarms can help with a new installation, a repair or an upgrade.',
    division: 'security',
    image: 'wiring',
    sourceIds: ['prestige-alarm-systems.html'],
    sections: [
      {
        heading: 'Wiring a new building',
        body: 'Talk to Hewberry while you’re drawing up the plans, before the electrician runs the wiring. Mark doors, windows and the keypad on your floor plan. Decide where you might want cameras later, while it’s easy to run cable.',
      },
      {
        heading: 'Keeping parts of an old system',
        body: 'An existing panel, sensors and wiring may still be useful. Tell the installer what works, what’s changed and which areas you want to add. Have the model handy if you know it.',
      },
      {
        heading: 'Connecting to a station',
        link: { label:'How alarm monitoring works', href:'/monitoring/alarm-monitoring/' },
        body: 'When you want someone to act on an alarm while you’re away, ask which signals can go to a monitoring station. Confirm how the panel will send them before choosing the equipment.',
      },
    ],
    questions: [
      {
        question: 'When should I bring in the installer?',
        answer: 'For new construction, call during the design stage. Give Hewberry your town and building schedule so the team can confirm availability.',
      },
      {
        question: 'How do I get a price for an upgrade?',
        answer: 'Call with the age and model of the panel if you know them, plus the doors and rooms you’d like to cover. Ask for separate costs for equipment, installation and any ongoing monitoring.',
      },
      {
        question: 'Who can help with a fault?',
        answer: 'Check the name on your bill. If it’s Hewberry, call the Vernon office about service. For a change to the people called after an alarm, contact your monitoring provider.',
      },
    ],
    related: [
      { label: 'Alarm monitoring', href: '/monitoring/alarm-monitoring/' },
      { label: 'Fire and water detection', href: '/monitoring/fire-flood/' },
      { label: 'Access control', href: '/security/access-control/' },
      { label: 'Help with an existing alarm', href: '/support/' },
    ],
  },
  {
    path: '/security/video-surveillance/',
    questionTitle: 'Choosing cameras',
    nextStep: 'Talk through the camera views',
    title: 'Video surveillance',
    description: 'Plan security cameras for a home or business with Hewberry Alarms. Compare camera views, recording and alarm-triggered video review.',
    lead: 'Can you see both parcels after dark? Compare the light at this entrance, then think about what a camera needs to show at your door.',
    division: 'security',
    image: 'equipment',
    sourceIds: ['prestige-video-surveillance.html'],
    sections: [
      {
        heading: 'Views by day and night',
        body: 'In the illustration, the wall light catches the large parcel. The smaller one by the window is easy to miss. Walk each entrance after closing and tell the installer where shadows, glare or parked vehicles block the view.',
      },
      {
        heading: 'Finding a recording',
        body: 'If a delivery is missed on Friday, will the footage still be there on Monday? Decide how far back you need to look, who can view recordings and whether to record continuously or when something moves.',
      },
      {
        heading: 'An operator’s view',
        link: { label:'How video monitoring works', href:'/monitoring/remote-video-monitoring/' },
        body: 'Hewberry can help you choose the camera and where it goes. For video verification, ask Prestige Monitoring Station whether an operator can see the area that triggered the alarm. The station needs a compatible system.',
      },
    ],
    questions: [
      {
        question: 'Can I use the cameras I already have?',
        answer: 'Give Hewberry the camera and recorder models if you have them. Explain which views work well and where you lose detail. The installer can check what’s compatible.',
      },
      {
        question: 'What goes into a camera quote?',
        answer: 'Tell the Vernon office your town, how many areas you need to see, how long you want recordings kept and what wiring is available. Ask about the cost of monitoring separately.',
      },
      {
        question: 'Who can see the footage?',
        answer: 'Decide who needs access and ask the installer which permissions the recorder supports. Confirm any access the monitoring station would need before you connect it.',
      },
    ],
    related: [
      { label: 'Remote video monitoring', href: '/monitoring/remote-video-monitoring/' },
      { label: 'Access control', href: '/security/access-control/' },
      { label: 'Security systems and installation', href: '/security/' },
    ],
  },
  {
    path: '/security/access-control/',
    questionTitle: 'Doors and access cards',
    nextStep: 'Plan your first door',
    title: 'Access control',
    description: 'Plan electronic door access for staff, tenants and contractors with Hewberry Alarms in Vernon. Discuss cards, keypads, schedules and existing locks.',
    lead: 'A tenant needs the front door every day. A contractor may only need the mechanical room on Tuesdays. Electronic access lets you plan for both.',
    division: 'security',
    image: 'access',
    sourceIds: ['prestige-access-control.html'],
    sections: [
      {
        heading: 'One entrance at a time',
        body: 'Walk through the building and list the doors that need different rules. Hewberry installs access systems that can use cards or keypads. Ask which will work with the hardware you have.',
      },
      {
        heading: 'Staff and tenant changes',
        body: 'Decide who can add a new employee or remove a former tenant. For a shared space, agree on who can change the hours and who needs a record of entry.',
      },
      {
        heading: 'Locks, alarms and cameras',
        body: 'Tell the installer about existing locks, alarms and door cameras. Ask how an authorised entry would affect the alarm and how the doors would work during a power outage.',
      },
    ],
    questions: [
      {
        question: 'Can I start with one door?',
        answer: 'Bring the door type and the number of users to Hewberry. If other entrances may follow, ask which equipment can serve them later.',
      },
      {
        question: 'What happens if someone loses a card?',
        answer: 'With individually managed cards, an administrator can disable the lost card. Agree on who can do that and how tenants should report a loss.',
      },
      {
        question: 'What does the installer need for a price?',
        answer: 'Tell the Vernon office where the building is and how many entrances, users and schedules you have. Existing door hardware and wiring can change the work required.',
      },
    ],
    related: [
      { label: 'Alarm systems and prewiring', href: '/security/alarm-systems/' },
      { label: 'Video surveillance', href: '/security/video-surveillance/' },
      { label: 'Security systems and installation', href: '/security/' },
    ],
  },
  {
    path: '/monitoring/',
    questionTitle: 'Coverage and costs',
    nextStep: 'Talk to the station',
    title: 'Alarm and video monitoring',
    description: 'Prestige Monitoring Station in Kamloops offers 24-hour alarm monitoring for homes and businesses, with video checks and environmental alerts.',
    lead: 'Prestige Monitoring Station in Kamloops monitors home and business alarms 24\u00a0hours a day. An operator follows the instructions for your property.',
    division: 'monitoring',
    image: 'night',
    sections: [
      {
        heading: 'Alarm monitoring',
        body: 'A door opens while the alarm is set. The panel sends a signal to the station.',
      },
      {
        heading: 'Video verification',
        body: 'With compatible cameras, an operator can check what’s happening at that door.',
      },
      {
        heading: 'Fire, water and temperature',
        body: 'A detector can report smoke, a water leak or a drop in temperature while you’re away.',
      },
    ],
    questions: [
      {
        question: 'Where does the station provide alarm monitoring?',
        answer: 'Prestige Monitoring Station serves the B.C. Southern Interior and the Okanagan Valley. Call the Kamloops team to check your address and equipment.',
      },
      {
        question: 'Can I switch with my existing panel?',
        answer: 'The station will ask about your panel and can arrange a technician visit. Have the model handy if you know it. Ask what can stay and what needs to change.',
      },
      {
        question: 'How do I compare monitoring costs?',
        answer: 'Tell the station which signals you need monitored and whether an operator should check video. Ask for connection or equipment charges separately from the recurring fee.',
      },
      {
        question: 'How do I update my call list?',
        answer: 'Call the monitoring company on your agreement. Ask how to change a keyholder, a phone number or the order of contacts. Keep account information out of the quote worksheet.',
      },
    ],
    related: [
      { label: 'Alarm monitoring', href: '/monitoring/alarm-monitoring/' },
      { label: 'Remote video monitoring', href: '/monitoring/remote-video-monitoring/' },
      { label: 'Fire and water detection', href: '/monitoring/fire-flood/' },
      { label: 'Industrial and elevator monitoring', href: '/worker-safety/industrial-monitoring/' },
    ],
  },
  {
    path: '/monitoring/alarm-monitoring/',
    questionTitle: 'Getting connected',
    nextStep: 'Check your alarm panel',
    title: 'Alarm monitoring',
    description: 'See how operators in Kamloops handle home and business alarms. Ask about switching providers, connecting a panel or updating your contacts.',
    lead: 'Your alarm panel reports an event to Prestige Monitoring Station. In Kamloops, an operator checks the signal and follows the instructions for your property.',
    division: 'monitoring',
    image: 'station',
    sourceIds: ['prestige-alarm-monitoring.html'],
    sections: [
      {
        heading: 'The signal from your panel',
        body: 'A door opening after closing and a low-temperature alarm in a vacant house call for different decisions. Agree on which signals to monitor and what you want the station to do for each one.',
      },
      {
        heading: 'Your call list',
        body: 'A keyholder might take the first call about a door. A heating problem might need someone else. Choose who to call first and what should happen if that person can’t be reached.',
      },
      {
        heading: 'Switching an existing alarm',
        body: 'Call the station with your town and panel model. The team will ask about the equipment and can arrange for a technician to check the system. Confirm the changeover and any work needed before ending an existing service.',
      },
    ],
    questions: [
      {
        question: 'Do I need a landline?',
        answer: 'Some panels can send signals over the internet or a cellular connection. The station can check the options for your panel and location.',
      },
      {
        question: 'Is my town covered?',
        answer: 'The station lists the B.C. Southern Interior and Okanagan Valley for alarm monitoring. Ask about your property and any equipment or connection costs before signing up.',
      },
      {
        question: 'What if a keyholder changes?',
        answer: 'Call the company on your monitoring agreement. Ask how to update the contact list and confirm the order of calls.',
      },
    ],
    related: [
      { label: 'Fire and water detection', href: '/monitoring/fire-flood/' },
      { label: 'Remote video monitoring', href: '/monitoring/remote-video-monitoring/' },
      { label: 'Customer support', href: '/support/' },
    ],
  },
  {
    path: '/monitoring/remote-video-monitoring/',
    questionTitle: 'What the station can see',
    nextStep: 'Discuss video verification',
    title: 'Remote video monitoring',
    description: 'See how Prestige Monitoring Station checks a camera when an alarm comes in. Ask about existing equipment and the view your operator needs.',
    lead: 'When an alarm comes in, an operator at Prestige Monitoring Station can check a camera to see what’s happening at the property.',
    division: 'monitoring',
    image: 'verification',
    sourceIds: ['prestige-remote-video-monitoring.html'],
    sections: [
      {
        heading: 'The view that matters',
        body: 'If a gate alarm goes off, the operator needs to see the gate. A camera that shows the whole yard may miss detail at the entrance.',
      },
      {
        heading: 'What the operator does',
        body: 'With video verification set up, the operator checks the view linked to the alarm. If someone has entered, the operator can keep watching while contacting the people named in the response plan.',
      },
      {
        heading: 'Before you connect',
        body: 'Have the camera and recorder models ready. Tell the Kamloops team which entrances matter, when the property is occupied and whether the view changes at night.',
      },
    ],
    questions: [
      {
        question: 'Is someone watching all the time?',
        answer: 'This service uses an alarm to prompt a camera check. If you need scheduled viewing or other coverage, discuss the hours and duties with the station before you choose a plan.',
      },
      {
        question: 'Can the station use my existing recorder?',
        answer: 'Compatibility depends on the equipment and the connection. Ask which views the station can use at your location and whether any changes would add to the cost.',
      },
      {
        question: 'How does this differ from recording?',
        answer: 'A recorder keeps footage to look at later. With video verification, an operator can look at a camera when the alarm arrives.',
      },
    ],
    related: [
      { label: 'Video surveillance installation', href: '/security/video-surveillance/' },
      { label: 'Alarm monitoring', href: '/monitoring/alarm-monitoring/' },
      { label: 'Alarm and video monitoring', href: '/monitoring/' },
    ],
  },
  {
    path: '/monitoring/fire-flood/',
    questionTitle: 'Sensors and contacts',
    nextStep: 'Discuss a sensor alert',
    title: 'Fire and water detection',
    description: 'Ask Prestige Monitoring Station about monitoring fire detectors, water sensors and temperature alarms at home, at work or at a seasonal property.',
    lead: 'A leak near a water heater or a heating failure at a cabin can go unnoticed for days. Monitored sensors can report the change while you’re away.',
    division: 'monitoring',
    image: 'fire',
    sourceIds: ['prestige-fire-flood.html'],
    sections: [
      {
        heading: 'Fire detector signals',
        body: 'A compatible detection system can send a fire signal to Prestige Monitoring Station. Give the team details about the building and any written requirements so they can check the proposed arrangement.',
      },
      {
        heading: 'Water near equipment',
        body: 'A laundry room, hot water tank or mechanical room may be the first place a leak shows up. Discuss sensor placement and identify the person who can check the property if the station receives an alert.',
      },
      {
        heading: 'A drop in temperature',
        body: 'In a vacant building, low temperature can be a sign that the heat has failed. Agree on the temperature that should trigger an alert and who can get there to investigate.',
      },
    ],
    questions: [
      {
        question: 'Can I connect a water sensor to an existing alarm?',
        answer: 'That depends on the sensor and panel. Share the model and where you’d like to place the sensor. Ask the station what needs to be installed and what monitoring would cost.',
      },
      {
        question: 'Can I use different contacts for each signal?',
        answer: 'Discuss each type of alert with your provider. Confirm the response instructions that apply before service begins and review them when staff or keyholders change.',
      },
    ],
    related: [
      { label: 'Alarm monitoring', href: '/monitoring/alarm-monitoring/' },
      { label: 'Alarm systems and prewiring', href: '/security/alarm-systems/' },
      { label: 'Industrial and elevator monitoring', href: '/worker-safety/industrial-monitoring/' },
    ],
  },
  {
    path: '/worker-safety/',
    questionTitle: 'Planning check-ins',
    nextStep: 'Plan for a shift',
    title: 'Workforce and industrial safety',
    description: 'Arrange scheduled check-ins for people working alone. Compare phone and device options, missed check-ins, and equipment or elevator monitoring.',
    lead: 'Agree on when a person working alone will check\u00a0in. If they miss a check-in, an operator follows the steps you’ve set for that shift.',
    division: 'safety',
    image: 'field',
    sections: [
      {
        heading: 'Scheduled worker check-ins',
        body: 'A maintenance worker might be the last person in a building. Agree on how they’ll check in, when to expect them and who is on duty to take a call.',
      },
      {
        heading: 'Crews away from cell service',
        body: 'Four Star and Amtrak offer phone and text contact as well as SPOT device monitoring. If the route takes a worker beyond cell service, ask about the device and coverage they’ll need.',
      },
      {
        heading: 'Equipment and elevator calls',
        body: 'A person calling from a stalled elevator needs to speak to an operator. A pump fault may need a technician. Amtrak also handles these calls and equipment alarms.',
      },
    ],
    questions: [
      {
        question: 'Who sets the check-in schedule?',
        answer: 'Bring your workplace’s procedure and shift times to the service team. Agree on the method, timing, backup contacts and actions for a missed check-in before the first shift.',
      },
      {
        question: 'What if our crew works in more than one place?',
        answer: 'Describe the sites and routes. The provider can discuss phone coverage and device options for each one. Ask what happens if the worker changes location during a shift.',
      },
      {
        question: 'What should I bring to a quote call?',
        answer: 'Have a typical shift schedule, the number of people working alone and the contact methods they use. Ask about service and device costs separately.',
      },
      {
        question: 'How do I change an on-call contact?',
        answer: 'Contact the provider on your agreement. Confirm when the new schedule takes effect and how to reach the backup person.',
      },
    ],
    related: [
      { label: 'Industrial and elevator monitoring', href: '/worker-safety/industrial-monitoring/' },
      { label: 'Live answering and dispatch', href: '/answering/live-answering/' },
      { label: 'Alarm and video monitoring', href: '/monitoring/' },
    ],
  },
  {
    path: '/worker-safety/industrial-monitoring/',
    questionTitle: 'Alerts across sites',
    nextStep: 'Discuss an equipment alarm',
    title: 'Industrial and elevator monitoring',
    description: 'Amtrak Communications handles elevator emergency phones and equipment alarms, including building systems and oil and gas well sites.',
    lead: 'Amtrak Communications answers elevator emergency phones and monitors equipment alarms. The operator needs to know which building, elevator or piece of equipment needs attention.',
    division: 'safety',
    image: 'intercom',
    sourceIds: ['prestige-industrial-monitoring.html'],
    sections: [
      {
        heading: 'Elevator emergency phones',
        body: 'A person in a stopped elevator needs someone to answer. Confirm how the operator can identify the building and car, and who to contact for help at that property.',
      },
      {
        heading: 'Plant and well-site alarms',
        body: 'An equipment alert can come from a building’s mechanical systems or a well site. List the equipment, the signals it can send and the person qualified to follow up on each one.',
      },
      {
        heading: 'Changes between shifts',
        body: 'A service company might take daytime calls while a duty manager covers nights. Review the contact order whenever responsibilities change and confirm the new instructions with the provider.',
      },
    ],
    questions: [
      {
        question: 'Can I include more than one site?',
        answer: 'Bring a list of the buildings, elevator cars and remote sites to the Regina team. Ask which connections they can monitor at each location and how the work would be priced.',
      },
      {
        question: 'Does an equipment alarm count as a worker check-in?',
        answer: 'An equipment signal reports a condition at the site. Arrange separate check-ins for the people who work there alone.',
      },
    ],
    related: [
      { label: 'Workforce and industrial safety', href: '/worker-safety/' },
      { label: 'Fire and water detection', href: '/monitoring/fire-flood/' },
      { label: 'Live answering and dispatch', href: '/answering/live-answering/' },
    ],
  },
];
