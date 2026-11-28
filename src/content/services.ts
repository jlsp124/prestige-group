import type { DetailPage } from './schema';

export const servicePages: DetailPage[] = [
  {
    path: '/security/',
    title: 'Security systems and installation',
    description: 'Plan alarm systems, construction prewiring, camera coverage and controlled entry for a home or business.',
    lead: 'Plan your alarm, cameras and doors around how people actually use the property. Start with a new build, a new tenant or the equipment already in place.',
    division: 'security',
    image: 'equipment',
    sections: [
      {
        heading: 'Alarm systems and prewiring',
        body: 'Plan sensors, cable routes and panel placement while a site is still under construction. For an existing property, first identify the equipment you want to keep and the gaps you need to cover.',
      },
      {
        heading: 'Cameras and visibility',
        body: 'Start with the areas you need to see. Entrances, loading bays and shared spaces each need enough detail to understand what happened in the conditions you expect.',
      },
      {
        heading: 'Controlled doors',
        body: 'Decide which entrances need credentials and which people use each door. Schedules and permissions help keep shared buildings, staff-only areas and contractor access manageable.',
      },
    ],
    questions: [
      {
        question: 'What should I bring to the first conversation?',
        answer: 'Share the property type, planned opening or construction date, and any known equipment. A floor plan or short list of doors and problem areas is a useful starting point.',
      },
      {
        question: 'Can I plan installation and monitoring together?',
        answer: 'Yes. Ask which signals the proposed system can send and how each should be handled. Confirm the monitoring plan and equipment compatibility as part of the scope.',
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
    title: 'Alarm systems and prewiring',
    description: 'Scope a new alarm system, construction prewiring or an upgrade to an existing alarm panel.',
    lead: 'Set up an alarm for the property as it is used today. Plan the wiring early for a new build, or review the panel and sensors before upgrading an existing system.',
    division: 'security',
    image: 'wiring',
    sourceIds: ['prestige-alarm-systems.html'],
    sections: [
      {
        heading: 'Prewiring for a new build',
        body: 'Bring the security layout into the construction schedule before walls close. Start with entrances, sensor locations and the route back to the panel. Flag any later additions that might need a cable run.',
      },
      {
        heading: 'Existing alarms and renovations',
        body: 'An older panel, a new entrance or a change in how the space is used can all change the scope. An equipment review helps you decide which wiring and sensors are worth keeping.',
      },
      {
        heading: 'Signals the system should send',
        body: 'Decide which events should trigger an alert and whether someone should receive those signals off site. This helps scope the panel, communication connection and any separate monitoring service.',
      },
    ],
    questions: [
      {
        question: 'Will everything need replacing if I already have an alarm?',
        answer: 'That depends on the panel, wiring and sensors. Share the equipment model if you know it so the installer can review compatibility before recommending changes.',
      },
      {
        question: 'When should I discuss an alarm for a new build?',
        answer: 'Raise it during design or before the electrical rough-in. That gives the builder and installer time to agree on sensor positions and cable routes.',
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
    title: 'Video surveillance',
    description: 'Plan camera placement, recording and detection for entrances, loading areas and other points on your property.',
    lead: 'Put cameras where the footage will answer a question. Start with what you need to see, how far away it is and what the site looks like after dark.',
    division: 'security',
    image: 'equipment',
    sourceIds: ['prestige-video-surveillance.html'],
    sections: [
      {
        heading: 'A clear view of each area',
        body: 'A wide view of a yard and a close view of someone at an entrance serve different purposes. Walk the site to check angles, obstructions, existing light and changes between day and night.',
      },
      {
        heading: 'Recording and motion detection',
        body: 'Agree on where activity should be recorded, how long footage needs to be available and who needs access to it. Review how motion alerts behave around recurring activity such as passing vehicles.',
      },
      {
        heading: 'Video review after an alert',
        body: 'Cameras can record for later review. If you also need a person to check footage when an alarm comes in, ask about video monitoring and whether the planned system can support it.',
      },
    ],
    questions: [
      {
        question: 'Can I keep my existing cameras?',
        answer: 'Share the camera and recorder models, where the cameras are aimed and what you need to improve. Compatibility, condition and the quality of each view help determine what can stay.',
      },
      {
        question: 'How long do recordings stay available?',
        answer: 'Retention depends on storage, video quality, the number of cameras and when they record. Set a retention goal before agreeing to a system design.',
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
    title: 'Access control',
    description: 'Plan electronic door access, credentials, schedules and permissions for one entrance or a larger property.',
    lead: 'Give staff, tenants and contractors access to the doors they need at the times they need them. Start with one entrance or plan permissions across a building.',
    division: 'security',
    image: 'access',
    sourceIds: ['prestige-access-control.html'],
    sections: [
      {
        heading: 'Doors and credentials',
        body: 'Map the doors with different access needs. Then decide what people should use at each door, such as a card, a fob or a keypad.',
      },
      {
        heading: 'Permissions and schedules',
        body: 'Plan distinct access for roles such as staff, tenants and contractors. Decide who can issue or remove credentials and which access events need to be recorded.',
      },
      {
        heading: 'Existing building systems',
        body: 'Identify the locks, door hardware, alarms and cameras already in place. For any connections between systems, confirm which equipment can share events and how doors should behave during an outage.',
      },
    ],
    questions: [
      {
        question: 'Can I start with just one door?',
        answer: 'Yes. Start with the door that needs different permissions, such as a shared entrance or a stockroom. Note which other entrances may need access control later.',
      },
      {
        question: 'What happens when a credential is lost?',
        answer: 'An administrator can deactivate a lost credential on systems that manage credentials individually. Establish who can make that change and how people should report a loss.',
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
    title: 'Alarm and video monitoring',
    description: 'Compare alarm monitoring, operator video verification, and fire, water and environmental sensor monitoring.',
    lead: 'Prestige Monitoring Station in Kamloops handles alarm signals from homes and businesses. Decide what should reach an operator and what should happen when it does.',
    division: 'monitoring',
    image: 'night',
    sections: [
      {
        heading: 'Alarm signals',
        body: 'Monitored alarms send a signal to the station. The response depends on the type of alert, the property and the instructions on the account.',
      },
      {
        heading: 'Video verification',
        body: 'When a compatible setup sends an alarm, an operator can review the camera view to assess what is happening. Choose views and alert rules that give the operator useful context.',
      },
      {
        heading: 'Fire, water and temperature',
        body: 'Fire detection, water sensors and temperature alerts can report conditions that need attention beyond an intrusion alarm. Specify the sensors and the right contact for each event.',
      },
    ],
    questions: [
      {
        question: 'Can I change providers with equipment I already own?',
        answer: 'Ask for a compatibility review. The alarm panel, communication connection and account setup will determine which parts can transfer.',
      },
      {
        question: 'How are the right people contacted?',
        answer: 'Agree on a response plan and contact list during setup. Include the order to call people in and instructions for each alert type.',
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
    title: 'Alarm monitoring',
    description: 'Learn how the Kamloops monitoring station receives alarm signals and uses your property’s response instructions.',
    lead: 'The Kamloops station provides 24-hour alarm monitoring for homes and businesses. Your system sends the signal and an operator uses the agreed response instructions to follow it up.',
    division: 'monitoring',
    image: 'operator',
    sourceIds: ['prestige-alarm-monitoring.html'],
    sections: [
      {
        heading: 'From signal to response',
        body: 'When an alarm reports to the station, the operator uses the signal type and account instructions to decide the next step. Confirm how each signal should be handled before service begins.',
      },
      {
        heading: 'A current contact list',
        body: 'Keep the names, numbers and order of contact current. A manager, keyholder or on-call technician may be the best contact for different events at the same property.',
      },
      {
        heading: 'Connecting an existing panel',
        body: 'Before changing monitoring providers, identify your panel model and how it communicates. That gives the monitoring team a starting point for checking whether the existing system can be connected.',
      },
    ],
    questions: [
      {
        question: 'Who checks a monitored alarm?',
        answer: 'Prestige Monitoring Station provides live operator monitoring in Kamloops. The operator follows the instructions on the account based on the signal received.',
      },
      {
        question: 'What if a keyholder or on-call number changes?',
        answer: 'Contact customer support to find the right team for your account. Have the property address and the updated contact details available.',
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
    title: 'Remote video monitoring',
    description: 'Find out how operators review compatible site cameras when an alarm is received, and how to prepare the right camera views.',
    lead: 'Give operators a view of the property when an alarm comes in. With compatible cameras, they can check the scene and use what they see to guide the response.',
    division: 'monitoring',
    image: 'verification',
    sourceIds: ['prestige-remote-video-monitoring.html'],
    sections: [
      {
        heading: 'What the operator sees',
        body: 'An alarm gives the operator a reason to review the relevant camera view. Clear views of access points, gates and loading areas can help an operator understand the event before contacting the people on the account.',
      },
      {
        heading: 'Where video review helps',
        body: 'Work sites, commercial properties and outdoor yards can all benefit from a view of the alarm area. Start with the places people enter and the areas where activity matters after the site closes.',
      },
      {
        heading: 'Preparing cameras for monitoring',
        body: 'Confirm which cameras and recorders can be connected. Share the hours the site is occupied, how the views look at night and the actions you expect after different kinds of alerts.',
      },
    ],
    questions: [
      {
        question: 'How is video monitoring different from a recording system?',
        answer: 'A recording system stores footage for review. Video monitoring gives an operator access to the relevant camera view when an alarm needs checking.',
      },
      {
        question: 'Can you use cameras already on site?',
        answer: 'Have the camera and recorder models ready, along with a list of the areas they cover. The team can assess whether the equipment can connect and whether each image will be useful during an alert.',
      },
      {
        question: 'Can we discuss scheduled site coverage?',
        answer: 'Describe which areas and hours are important. Ask whether checking a camera on an alarm or a separately arranged monitoring plan fits your site.',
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
    title: 'Fire and water detection',
    description: 'Explore monitoring for fire detectors, water sensors and temperature conditions at homes, businesses and seasonal properties.',
    lead: 'A fire, leak or drop in temperature can start when a property is empty. Monitored detectors can report an alert and give the operator an agreed contact plan to follow.',
    division: 'monitoring',
    image: 'fire',
    sourceIds: ['prestige-fire-flood.html'],
    sections: [
      {
        heading: 'Fire detector monitoring',
        body: 'A compatible fire detection system can report a signal to the station. Confirm which system and signals are in scope and who the station should contact for each type of event.',
      },
      {
        heading: 'Water and leak sensors',
        body: 'Identify places where an early warning would help, such as a water heater, laundry area or mechanical room. Decide who can attend the property or isolate the water supply when an alert comes in.',
      },
      {
        heading: 'Temperature and seasonal sites',
        body: 'Low-temperature monitoring can help identify a potential heating failure at an unoccupied site. Agree on the threshold and who can check the property when temperatures drop.',
      },
    ],
    questions: [
      {
        question: 'Can a water sensor report through an existing alarm?',
        answer: 'That depends on the sensor and panel. Share the model and the area you want to monitor so the team can assess compatibility.',
      },
      {
        question: 'What if an insurer or building owner specifies a requirement?',
        answer: 'Bring the written requirement when you discuss the system. The provider can then confirm what equipment and monitoring can be included in the proposed scope.',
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
    title: 'Workforce and industrial safety',
    description: 'Plan lone-worker check-ins, remote crew communication and industrial or elevator monitoring.',
    lead: 'Set a check-in plan for people working alone and a clear response for equipment alerts. Give the operator the information needed to reach the right team.',
    division: 'safety',
    image: 'field',
    sections: [
      {
        heading: 'Scheduled worker check-ins',
        body: 'Set the check-in times around the work. Agree on how a worker reports their status and what the operator should do if a check-in is missed.',
      },
      {
        heading: 'Crews beyond cellular coverage',
        body: 'Four Star Communications and Amtrak Communications list SPOT satellite device monitoring. Confirm the supported equipment, coverage and escalation instructions for the work site or route.',
      },
      {
        heading: 'Equipment and elevator events',
        body: 'An equipment alert and an elevator call need different instructions. Identify who is on call, where the signal comes from and how each event should be escalated.',
      },
    ],
    questions: [
      {
        question: 'Who sets the worker check-in schedule?',
        answer: 'The employer defines the timing, contacts and escalation procedure for the work. Share those details when arranging monitoring so the operator knows what to do.',
      },
      {
        question: 'Can office calls and worker check-ins be managed differently?',
        answer: 'Yes. Describe your answering instructions and check-in plan separately so each reaches the appropriate contact.',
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
    title: 'Industrial and elevator monitoring',
    description: 'Plan the response to elevator calls and equipment alarms, with site details and escalation contacts ready for operators.',
    lead: 'Give operators a clear way to handle elevator calls and equipment alarms. Start with what sends the alert, where it comes from and who can respond.',
    division: 'safety',
    image: 'worksite',
    sourceIds: ['prestige-industrial-monitoring.html'],
    sections: [
      {
        heading: 'Elevator calls',
        body: 'Discuss monitoring for the elevator emergency phone and identify each building and car. Document who should be contacted when an operator receives a call, including building staff or the elevator service company.',
      },
      {
        heading: 'Building and equipment alerts',
        body: 'List the signals each site needs to report, such as an equipment fault, a temperature condition or an alert from well-site equipment. Confirm what the hardware can send and who needs each alert.',
      },
      {
        heading: 'A response plan for each site',
        body: 'Provide the site identifier, access instructions, the order of contacts and the circumstances that call for escalation. Review the plan after changes to equipment or on-call staff.',
      },
    ],
    questions: [
      {
        question: 'What should I know about a remote site before asking for monitoring?',
        answer: 'List the signals and equipment that need attention, the communication connection available and the person who can respond. For remote workers, discuss check-ins and satellite communication as a separate service.',
      },
      {
        question: 'Can I include multiple buildings or elevator cars?',
        answer: 'Identify each building and car when discussing setup. Clear labels help the operator and your response contact understand where help is needed.',
      },
    ],
    related: [
      { label: 'Workforce and industrial safety', href: '/worker-safety/' },
      { label: 'Fire and water detection', href: '/monitoring/fire-flood/' },
      { label: 'Live answering and dispatch', href: '/answering/live-answering/' },
    ],
  },
];
