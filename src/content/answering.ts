import type { AnsweringMarket, DetailPage } from './schema'

type RegionalAnswering = AnsweringMarket & {
  lead: string
  description: string
  localContext: string
  planningHeading: string
  planningDetail: string
  question: string
  answer: string
  relatedService?: { label: string; href: string }
}

const fourStarLocations = 'https://fourstarcommunications.com/our-locations/'
const amtrak = 'https://amtrak365.com/'

// Public profile URLs provide the legacy name and market context. Sales and support
// stay on separate paths, and a listed market never implies a walk-in office.
const regionalAnswering: RegionalAnswering[] = [
  {
    city: 'Kamloops',
    province: 'British Columbia',
    provinceCode: 'BC',
    slug: 'kamloops',
    legacyName: 'Four Star Communications',
    legacyUrl: 'https://fourstarcommunications.com/contact-us/',
    description: 'Call Four Star Communications in Kamloops about live answering, transfers or messages. Get support for an existing account.',
    lead: 'Cover the main line during busy hours or after the office closes. Decide when the operator should take a message or put the call through.',
    localContext: 'Four Star Communications has an office in Kamloops. Operators can put a call through to your team or send a message by text or email.',
    planningHeading: 'Daytime and overnight calls',
    planningDetail: 'Start with your weekday hours, the times calls tend to go unanswered and your holiday schedule. Decide which messages can wait until morning and which should reach the on-call person that night.',
    question: 'Can calls be sent to different people during the day and after hours?',
    answer: 'Set separate instructions for each period and name a backup for urgent calls. Review the chosen routing before calls are forwarded.',
  },
  {
    city: 'Vernon',
    province: 'British Columbia',
    provinceCode: 'BC',
    slug: 'vernon',
    legacyName: 'Vernon Answering Service',
    legacyUrl: fourStarLocations + 'vernon-answering-service/',
    publishedPhone: { label: '250-374-4584', href: 'tel:+12503744584' },
    description: 'Find live answering in Vernon and prepare an after-hours call plan. Reach Vernon Answering Service or Hewberry Alarms.',
    lead: 'Keep the business line covered while your team is on a job, with instructions for messages and call transfers.',
    localContext: 'For help with phone calls, look for Vernon Answering Service on your account. For an alarm or camera installation in Vernon, contact Hewberry Alarms.',
    planningHeading: 'Calls while you’re out on a job',
    planningDetail: 'List the details your crew needs before returning a call, such as the work address, the callback number and what the caller is asking for. Set separate instructions for new enquiries and urgent work already underway.',
    question: 'Where should I start if I need help with a security system in Vernon?',
    answer: 'Choose Security systems for installation enquiries. For an existing account, choose Customer support and identify the provider on your service documents.',
    relatedService: { label: 'Security systems in Vernon', href: '/security/' },
  },
  {
    city: 'Prince George',
    province: 'British Columbia',
    provinceCode: 'BC',
    slug: 'prince-george',
    legacyName: 'Replay Message Centre',
    publishedPhone: { label: '250-564-7711', href: 'tel:+12505647711' },
    legacyUrl: fourStarLocations + 'replay-message-centre/',
    description: 'Contact Replay Message Centre in Prince George for after-hours calls, messages, dispatch and worker check-ins.',
    lead: 'Give callers a person to speak to after hours and give your on-call staff the information they need to act.',
    localContext: 'Replay Message Centre in Prince George takes messages, calls on-duty staff and dispatches orders. You can also arrange worker check-ins.',
    planningHeading: 'Who gets the next call?',
    planningDetail: 'For a repair call, the person on duty may need a site name, the fault and a callback number. Tell the operator which issues can wait until the office opens.',
    question: 'How do I set up worker check-ins alongside call answering?',
    answer: 'Start with a separate check-in schedule and escalation list for the crew, then review how it fits with your answering instructions.',
    relatedService: { label: 'Worker check-ins', href: '/worker-safety/' },
  },
  {
    city: 'Fort St. John',
    province: 'British Columbia',
    provinceCode: 'BC',
    slug: 'fort-st-john',
    legacyName: 'Pro Answering Service FSJ',
    legacyUrl: fourStarLocations + 'pro-answering-service-fsj/',
    description: 'Plan live answering for a Fort St. John business. Contact Pro Answering Service FSJ for help with calls or site alerts.',
    lead: 'Cover incoming calls while site staff are in the field, and specify how the operator should route an urgent call.',
    localContext: 'Pro Answering Service FSJ handles incoming calls. Alarm and video monitoring are available separately for work sites.',
    planningHeading: 'Separate calls from site alerts',
    planningDetail: 'For a call from a site, prepare a list of job names, locations and on-call roles so the operator can collect the right details. If you also use alarm monitoring, document its contacts and response instructions separately.',
    question: 'Can I discuss both answering and site monitoring?',
    answer: 'Identify both services in a quote request and list the site locations. Explain which calls need an operator and which alerts come from equipment.',
    relatedService: { label: 'Alarm and video monitoring', href: '/monitoring/' },
  },
  {
    city: 'Edmonton',
    province: 'Alberta',
    provinceCode: 'AB',
    slug: 'edmonton',
    legacyName: 'Edmonton Answering Service',
    legacyUrl: fourStarLocations + 'edmonton-answering-service/',
    description: 'Find live answering for Edmonton businesses, with guidance on covering busy lines and reaching support for an existing account.',
    lead: 'When both reception lines are busy, where should the next call go? Discuss which calls an operator can take for you.',
    localContext: 'Edmonton Answering Service offers live answering, message delivery and worker check-ins. Use its published contact for account questions.',
    planningHeading: 'Coverage for overflow calls',
    planningDetail: 'List the lines that ring at reception. Write down which departments can take a transfer and who should receive the other messages.',
    question: 'Where should I start if I only need help at peak times?',
    answer: 'Bring an example of a busy period, which lines receive the calls and which enquiries should be transferred. Use that to specify your preferred coverage.',
  },
  {
    city: 'Lloydminster',
    province: 'Alberta',
    provinceCode: 'AB',
    slug: 'lloydminster',
    legacyName: 'Lloydminster Answering Service',
    legacyUrl: fourStarLocations + 'lloydminster-answering-service/',
    description: 'Contact Lloydminster Answering Service about business calls, field alarm callouts and worker check-ins. Prepare instructions for the on-call crew.',
    lead: 'Connect callers with the right person while field teams are away from the desk or changing shifts.',
    localContext: 'Lloydminster Answering Service has an office on the Alberta side of the city. Its team handles business calls, field alarm callouts and check-ins for people working alone.',
    planningHeading: 'On-call instructions by job',
    planningDetail: 'Give each job a site name and a backup contact. If a crew works across the provincial boundary, confirm whose local time the operator should use at shift change.',
    question: 'Should a caller’s message and an equipment alert follow the same route?',
    answer: 'Prepare separate instructions. A message may need a callback, while an equipment alert needs the agreed contact and escalation steps for that site.',
    relatedService: { label: 'Industrial monitoring', href: '/worker-safety/industrial-monitoring/' },
  },
  {
    city: 'Regina',
    province: 'Saskatchewan',
    provinceCode: 'SK',
    slug: 'regina',
    legacyName: 'Amtrak Communications',
    legacyUrl: amtrak + 'amtrak-communications-regina/',
    description: 'Contact Amtrak Communications in Regina about live answering, appointment reminders or phone coverage for multiple properties.',
    lead: 'If you manage several buildings, a caller may know the street address but have no idea which caretaker to ask for.',
    localContext: 'The Amtrak Communications office in Regina handles business calls and appointment reminders. You can also ask about equipment alerts and elevator calls.',
    planningHeading: 'Finding the right caretaker',
    planningDetail: 'List the address and caretaker for each building. Show the operator where to send tenant enquiries and which problems need a call to maintenance.',
    question: 'Who can help with my Amtrak Communications account?',
    answer: 'Call Amtrak at the number on this page. For help signing in, choose Client login under Customer support.',
    relatedService: { label: 'Elevator and equipment monitoring', href: '/worker-safety/industrial-monitoring/' },
  },
  {
    city: 'Saskatoon',
    province: 'Saskatchewan',
    provinceCode: 'SK',
    slug: 'saskatoon',
    legacyName: 'Saskatoon Answering Service',
    legacyUrl: amtrak + 'saskatoon-answering-service/',
    description: 'Plan Saskatoon telephone answering for routine and urgent calls. Find the Saskatoon Answering Service profile and options for existing customers.',
    lead: 'Keep a line open when your Saskatoon team is helping someone else. Set one route for urgent calls and another for messages that can wait.',
    localContext: 'Amtrak Communications provides live answering for Saskatoon businesses. The company’s office is in Regina.',
    planningHeading: 'The details behind each message',
    planningDetail: 'For routine enquiries, decide which information goes into the message and who receives it. A delivery driver waiting at a gate might need a transfer. A request for a receipt could go to accounts by email.',
    question: 'Can a message go to a different department from a transferred call?',
    answer: 'Specify recipients for messages and live transfers separately when you review the call plan.',
  },
  {
    city: 'Swift Current',
    province: 'Saskatchewan',
    provinceCode: 'SK',
    slug: 'swift-current',
    legacyName: 'Swift Current Telephone Answering Service',
    legacyUrl: amtrak + 'swift-current-telephone-answering-service/',
    description: 'Compare live answering and appointment call options for Swift Current. Get contact details for Swift Current Telephone Answering Service.',
    lead: 'Cover calls while your staff are with customers, and discuss appointment calls as part of your plan.',
    localContext: 'Swift Current Telephone Answering Service can route calls, book appointments and call customers to confirm a visit. The office is in Regina.',
    planningHeading: 'Prepare instructions for appointment calls',
    planningDetail: 'Decide what an operator should confirm, how callers ask to reschedule and who follows up when the requested time is unavailable. Agree on the information the operator needs to do that.',
    question: 'Can I include appointment confirmations as well as inbound answering?',
    answer: 'Yes. Ask Amtrak about both services. Outline the appointment window, the approved script and how you want any return calls handled.',
  },
  {
    city: 'Kindersley',
    province: 'Saskatchewan',
    provinceCode: 'SK',
    slug: 'kindersley',
    legacyName: 'Kindersley Telephone Answering Service',
    legacyUrl: amtrak + 'kindersley-telephone-answering-service/',
    description: 'Find after-hours and round-the-clock answering in Kindersley. Plan operator coverage around office hours and crew schedules.',
    lead: 'Choose when calls should reach a live operator and provide instructions for the periods your own team handles.',
    localContext: 'Kindersley Telephone Answering Service offers after-hours or round-the-clock coverage. If you already use Amtrak, check the name on your bill when you call for help.',
    planningHeading: 'Match the plan to your shifts',
    planningDetail: 'List when operators should take calls on weekdays, weekends and during seasonal schedule changes. Identify the shift lead who receives urgent messages and who to call if that person is unavailable.',
    question: 'Can I start with overnight and weekend coverage?',
    answer: 'Describe the hours your staff cover and when you want calls forwarded. The Kindersley profile lists after-hours answering as an option.',
    relatedService: { label: 'Workforce safety', href: '/worker-safety/' },
  },
  {
    city: 'Estevan',
    province: 'Saskatchewan',
    provinceCode: 'SK',
    slug: 'estevan',
    legacyName: 'Estevan Telephone Answering Service',
    legacyUrl: amtrak + 'estevan-telephone-answering-service/',
    description: 'Look up Estevan Telephone Answering Service and plan how an operator can put calls through to a crew in the field.',
    lead: 'Have an operator direct calls while your Estevan staff are handling service work or out on a job.',
    localContext: 'Estevan Telephone Answering Service routes incoming calls. Alarm monitoring, elevator calls and worker check-ins are separate services. The office is in Regina.',
    planningHeading: 'Details for a service call',
    planningDetail: 'For a service request, collect the site name, a callback number and a plain description of the problem. Set out which requests require a live transfer and which go into the next shift’s callback queue.',
    question: 'Where do I go if my enquiry is about an existing Estevan answering account?',
    answer: 'The Estevan profile lists several telephone numbers. Check the number on your bill against the provider’s contact page.',
    relatedService: { label: 'Industrial monitoring', href: '/worker-safety/industrial-monitoring/' },
  },
  {
    city: 'Cobourg and Port Hope',
    province: 'Ontario',
    provinceCode: 'ON',
    slug: 'cobourg',
    legacyName: 'CPH Communications',
    legacyUrl: fourStarLocations + 'cph-communications/',
    publishedPhone: { label: '1-905-372-2115', href: 'tel:+19053722115' },
    description: 'Reach CPH Communications for Cobourg and Port Hope answering service. Plan how to route calls for two locations.',
    lead: 'Customers in Cobourg and Port Hope may call one office. An operator can ask which community the call is about.',
    localContext: 'CPH Communications serves Cobourg and Port Hope from its office in Cobourg. Call the same number for either community.',
    planningHeading: 'Instructions for more than one community',
    planningDetail: 'If two different crews cover the area, give the operator an on-call name for each community. Let them know which messages can go to a shared inbox.',
    question: 'Where do existing CPH Communications customers start?',
    answer: 'See the CPH contact details on this page and use the provider name shown on your account.',
  },
]

export const answeringMarkets: AnsweringMarket[] = regionalAnswering.map(
  ({ city, province, provinceCode, slug, legacyName, legacyUrl, publishedPhone }) =>
    ({ city, province, provinceCode, slug, legacyName, legacyUrl, publishedPhone }),
)

const directoryLink = { label: 'Browse answering locations', href: '/answering/locations/' }
const liveAnsweringLink = { label: 'Live answering and dispatch', href: '/answering/live-answering/' }
const supportLink = { label: 'Customer support', href: '/support/' }
const quoteLink = { label: 'Get a quote', href: '/quote/' }

export const answeringPages: DetailPage[] = [
  {
    path: '/answering/',
    questionTitle: 'Setting up your line',
    nextStep: 'Arrange call coverage',
    title: 'Telephone answering',
    description: 'Arrange live telephone answering, after-hours transfers and messages through Four Star or Amtrak Communications. Find an answering service by city.',
    lead: 'When your line is busy or the office is closed, a live operator can take a message or put the caller through to the person on duty.',
    division: 'answering',
    image: 'answering',
    sections: [
      {
        heading: 'Hours that need cover',
        body: 'Four Star Communications and Amtrak Communications offer 24-hour answering. You can ask for evenings, weekends or help when everyone in the office is already on a call.',
      },
      {
        heading: 'Messages for the next day',
        body: 'You might want a name and callback number by email for a booking enquiry. A service call may need a street address and the name of the person on site.',
      },
      {
        heading: 'Calls that can’t wait',
        body: 'Give the operator a list of the calls that should go straight through and the name of the person on duty. Include a backup for each shift.',
      },
    ],
    questions: [
      {
        question: 'How will I get my messages?',
        answer: 'Four Star and Amtrak offer text and email. Choose who should get each kind of message and which calls an operator should transfer.',
      },
      {
        question: 'What do I need for a quote?',
        answer: 'Have your town, opening hours and a rough idea of your call volume ready. Mention your busiest times and whether you need messages, transfers or scheduled calls.',
      },
      {
        question: 'Is there a service for my city?',
        answer: 'Use the answering directory to find the company that lists your area. If you don’t see your city, call Four Star to ask about coverage.',
      },
      {
        question: 'Can I change my on-call schedule?',
        answer: 'Contact the company on your bill. Ask how to update the contact list and when the new schedule will take effect.',
      },
    ],
    related: [liveAnsweringLink, directoryLink, { label: 'Workforce safety', href: '/worker-safety/' }, supportLink],
    sourceIds: ['prestige-answering-service.html'],
  },
  {
    path: '/answering/live-answering/',
    questionTitle: 'After-hours calls',
    nextStep: 'Plan a call transfer',
    title: 'Live answering and dispatch',
    description: 'Decide which calls should go through to your team and which can wait for a message. Plan dispatch, after-hours answering and appointment calls.',
    lead: 'A caller wants to move an appointment. Another needs a technician tonight. You decide which calls an operator should put through and which messages can wait.',
    division: 'answering',
    image: 'answering',
    sections: [
      {
        heading: 'The first conversation',
        body: 'Tell Four Star or Amtrak what callers usually need. Work through the questions an operator should ask and decide how messages will reach the office.',
        points: [
          'For a booking, a name, number and preferred date may be enough.',
          'For a service call, the technician may also need the address and a description of the fault.',
        ],
      },
      {
        heading: 'Reaching someone on duty',
        body: 'If a repair needs attention tonight, the operator can transfer the call to your technician. Agree on who to try next if the technician is already on a job.',
      },
      {
        heading: 'Scheduled calls',
        body: 'Amtrak can call customers to book or confirm appointments. Discuss what an operator should do if the customer needs a different time.',
      },
    ],
    questions: [
      {
        question: 'How do I set up after-hours answering?',
        answer: 'Bring your weekday and holiday hours, the phone lines you want covered and a rough call count. Ask the provider about pricing and forwarding instructions. Test a message and a transfer before relying on the arrangement.',
      },
      {
        question: 'Can I check in on a technician working alone?',
        answer: 'Yes. Set up a separate schedule for worker check-ins. Agree on who should hear from the operator if a worker misses a call.',
      },
      {
        question: 'What if the duty roster changes?',
        answer: 'Call your answering provider to update the names and hours. Confirm who will take any calls during the changeover.',
      },
    ],
    related: [
      { label: 'Workforce safety', href: '/worker-safety/' },
      directoryLink,
      quoteLink,
      supportLink,
    ],
    sourceIds: ['prestige-live-answering.html'],
  },
  {
    path: '/answering/locations/',
    title: 'Answering service locations',
    description: 'Find telephone answering by city or company in British Columbia, Alberta, Saskatchewan and Ontario. Look up your provider and contact details.',
    lead: 'Find answering by city or by the name on your account.',
    division: 'answering',
    image: 'answering',
    sections: [
      {
        heading: 'Find the right service area',
        body: 'The directory groups published answering markets by province. Each market page identifies a familiar provider name and covers details to consider when setting up calls in that area.',
      },
      {
        heading: 'Help for existing accounts',
        body: 'Use the provider name listed on your service documents when you contact support. Include the city and whether you need help with answering, monitoring or another service.',
      },
    ],
    related: [liveAnsweringLink, supportLink, quoteLink],
    sourceIds: ['prestige-answering-locations.html'],
  },
  ...regionalAnswering.map((market): DetailPage => ({
    path: `/answering/locations/${market.slug}/`,
    title: `Answering service in ${market.city}`,
    description: market.description,
    lead: market.lead,
    division: 'answering',
    image: 'answering',
    sections: [
      { heading: 'Local answering services', body: market.localContext },
      { heading: market.planningHeading, body: market.planningDetail },
    ],
    questions: [{ question: market.question, answer: market.answer }],
    related: [
      directoryLink,
      liveAnsweringLink,
      ...(market.relatedService ? [market.relatedService] : []),
      supportLink,
    ],
    sourceIds: [`prestige-answering-${market.slug}.html`],
  })),
]
