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
    description: 'Explore Kamloops telephone answering, call transfers and on-call messages. Find support for an existing Four Star Communications account.',
    lead: 'Cover the main line during busy hours or after the office closes. Give an operator a clear route for every type of call.',
    localContext: 'Four Star Communications lists its office in Kamloops. Its answering services include live operators, call transfers and text or email messaging.',
    planningHeading: 'Call coverage that follows your hours',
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
    description: 'Find live answering in Vernon and prepare an after-hours call plan. Route existing Vernon Answering Service and Hewberry enquiries by service.',
    lead: 'Keep the business line covered while your team is on a job, with instructions for messages and call transfers.',
    localContext: 'Four Star’s directory lists Vernon Answering Service. In the same city, Hewberry Alarms provides security installation. Use the name on your account when you need help.',
    planningHeading: 'A plan for crews away from the office',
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
    legacyUrl: fourStarLocations + 'replay-message-centre/',
    description: 'Explore after-hours answering in Prince George, with context for Replay Message Centre, on-call dispatch and worker check-ins.',
    lead: 'Give callers a person to speak to after hours and give your on-call staff the information they need to act.',
    localContext: 'Replay Message Centre’s Prince George profile describes taking messages, calling out staff, dispatching orders and offering worker check-ins.',
    planningHeading: 'A clear on-call handoff',
    planningDetail: 'If a call needs dispatch, specify the questions the operator should ask, who takes the call and who is next if that person is unavailable. Set a different route for routine messages.',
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
    description: 'Plan live answering for a Fort St. John business. Find the Pro Answering Service FSJ name and separate caller routing from site alarms.',
    lead: 'Cover incoming calls while site staff are in the field, and specify how the operator should route an urgent call.',
    localContext: 'The Pro Answering Service FSJ profile lists telephone answering and separate alarm and video monitoring for sites.',
    planningHeading: 'Separate calls from site alerts',
    planningDetail: 'For a call from a site, prepare a list of job names, locations and on-call roles so the operator can collect the right details. If you also use alarm monitoring, document its contacts and response instructions separately.',
    question: 'Can I discuss both answering and site monitoring?',
    answer: 'Identify both services in a quote request and list the site locations. The tasks need distinct instructions and can be discussed together.',
    relatedService: { label: 'Alarm and video monitoring', href: '/monitoring/' },
  },
  {
    city: 'Edmonton',
    province: 'Alberta',
    provinceCode: 'AB',
    slug: 'edmonton',
    legacyName: 'Edmonton Answering Service',
    legacyUrl: fourStarLocations + 'edmonton-answering-service/',
    description: 'Explore live answering for Edmonton businesses, with guidance on covering busy lines and reaching support for an existing account.',
    lead: 'Keep routine enquiries moving when your Edmonton staff are already on another call.',
    localContext: 'Four Star’s regional directory lists Edmonton Answering Service for live telephone answering.',
    planningHeading: 'Coverage for overflow calls',
    planningDetail: 'Work out which calls should forward when the main line is busy or unanswered. For a business with several departments, a short directory of transfers and a separate callback queue can make the next step clear.',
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
    description: 'Find Lloydminster telephone answering and prepare on-call instructions for field staff. The published Lloydminster office is on the Alberta side.',
    lead: 'Connect callers with the right person while field teams are away from the desk or changing shifts.',
    localContext: 'Lloydminster Answering Service lists its office on the Alberta side of the city. Its public services include live answering, field alarm callouts and check-ins for workers on their own.',
    planningHeading: 'On-call instructions by job',
    planningDetail: 'Give your caller routes a site name, a primary contact and a backup for each active job. Confirm the local schedule if the people receiving calls work across the provincial boundary.',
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
    description: 'Explore Regina live answering and call management. Find Amtrak Communications account guidance, separate from equipment and elevator monitoring.',
    lead: 'Send business calls to a live operator who can take a message, direct an enquiry or follow your callout instructions.',
    localContext: 'Amtrak Communications lists its office in Regina. Its public services include call answering and routing, appointment calls and equipment and elevator monitoring.',
    planningHeading: 'Route calls by property or department',
    planningDetail: 'For a business with several properties or teams, write down which details identify the right location and who handles each type of enquiry. Give the operator a separate list for facilities issues and customer calls.',
    question: 'How do I find an existing Amtrak Communications account?',
    answer: 'Start at Customer support and identify Amtrak Communications as your provider. You can also continue to use the account details in your service documents.',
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
    localContext: 'Amtrak Communications lists Saskatoon as an answering market and describes live telephone operators on its Saskatoon profile. Its published office address is in Regina.',
    planningHeading: 'The details behind each message',
    planningDetail: 'For routine enquiries, decide which information goes into the message and who receives it. Define the issues that require a live transfer so the operator can distinguish priority calls from the callback list.',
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
    description: 'Compare live answering and appointment call options for Swift Current. Find the local Swift Current Telephone Answering Service name.',
    lead: 'Cover calls while your staff are with customers, and discuss appointment calls as part of your plan.',
    localContext: 'The Swift Current Telephone Answering Service profile describes live call routing, scheduled calls, and appointment bookings and confirmations. Its published office address is in Regina.',
    planningHeading: 'Prepare instructions for appointment calls',
    planningDetail: 'Decide what an operator should confirm, how callers ask to reschedule and who follows up when the requested time is unavailable. Discuss what information the operator needs access to for the workflow.',
    question: 'Can I include appointment confirmations as well as inbound answering?',
    answer: 'Include both jobs in your inquiry. Outline the appointment window, the approved script and how you want any return calls handled.',
  },
  {
    city: 'Kindersley',
    province: 'Saskatchewan',
    provinceCode: 'SK',
    slug: 'kindersley',
    legacyName: 'Kindersley Telephone Answering Service',
    legacyUrl: amtrak + 'kindersley-telephone-answering-service/',
    description: 'Explore after-hours and round-the-clock answering in Kindersley. Plan operator coverage around office hours and crew schedules.',
    lead: 'Choose when calls should reach a live operator and provide instructions for the periods your own team handles.',
    localContext: 'Four Star’s directory lists both after-hours and round-the-clock live answering for Kindersley Telephone Answering Service. Amtrak also lists Kindersley as an answering market.',
    planningHeading: 'Match the plan to your shifts',
    planningDetail: 'List when operators should take calls on weekdays, weekends and during seasonal schedule changes. Identify the shift lead who receives urgent messages and who takes the handoff if that lead is unavailable.',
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
    description: 'Explore Estevan telephone answering, call direction and dispatch planning. Find the Estevan Telephone Answering Service name for support.',
    lead: 'Have an operator direct calls while your Estevan staff are handling service work or out on a job.',
    localContext: 'The Estevan Telephone Answering Service profile describes live operators, call routing, and separate monitoring options for alarms, elevators and lone workers. Its published office address is in Regina.',
    planningHeading: 'Capture what the crew needs',
    planningDetail: 'For a service request, collect the site name, a callback number and a plain description of the problem. Set out which requests require a live transfer and which go into the next shift’s callback queue.',
    question: 'Where do I go if my enquiry is about an existing Estevan answering account?',
    answer: 'Use Customer support and identify Estevan Telephone Answering Service as your provider so the request can be directed by service.',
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
    description: 'Find telephone answering for Cobourg and Port Hope on one page. Read about the CPH Communications name and plan your call coverage.',
    lead: 'Give callers a live contact when your office closes or staff are tied up.',
    localContext: 'Four Star’s CPH Communications profile lists Cobourg and Port Hope as the service area and gives an office location in Cobourg. Both communities share an entry in this answering directory.',
    planningHeading: 'Instructions for more than one community',
    planningDetail: 'If your business serves both Cobourg and Port Hope, decide whether all messages go to the same team or should be directed by community. Ask the caller for their location if it changes who will follow up.',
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
    title: 'Telephone answering',
    description: 'Live telephone answering, call transfers and messaging for businesses. Compare call coverage and browse regional answering services.',
    lead: 'A live operator can take a message, transfer a call or follow the instructions you set for the on-call team.',
    division: 'answering',
    image: 'answering',
    sections: [
      {
        heading: 'Answering for busy lines and closed offices',
        body: 'Four Star Communications and Amtrak Communications offer 24/7 live answering. Choose when you need coverage and confirm how the operator should route calls for your plan.',
        points: [
          'Record the caller’s name, number and reason for calling.',
          'Transfer calls to the right department or designated staff member.',
          'Send a message in an agreed format so staff can follow up.',
        ],
      },
      {
        heading: 'Scheduled calls and messages',
        body: 'Published options include appointment calls, confirmations and scheduled wake-up calls. If you need outbound calls as well as answering, include both in the plan and agree how follow-up should be recorded.',
      },
      {
        heading: 'On-call instructions',
        body: 'Set out which calls are urgent and who is available for each shift. Worker check-ins can use a separate schedule and escalation list.',
      },
    ],
    questions: [
      {
        question: 'Can I get answering for evenings or overflow?',
        answer: 'Describe the hours your own team covers and when a call should go through to an operator. Confirm forwarding and availability for your service before changing your phone setup.',
      },
      {
        question: 'Can I choose where messages go?',
        answer: 'Set the recipient and delivery method in your call plan. Four Star and Amtrak list options including text and email.',
      },
    ],
    related: [liveAnsweringLink, directoryLink, { label: 'Workforce safety', href: '/worker-safety/' }, supportLink],
    sourceIds: ['prestige-answering-service.html'],
  },
  {
    path: '/answering/live-answering/',
    title: 'Live answering and dispatch',
    description: 'Plan live answering, on-call transfers and dispatch. See what to prepare, from a caller script to separate worker check-in instructions.',
    lead: 'Give callers a person to reach and give your team clear instructions for messages, transfers and callouts.',
    division: 'answering',
    image: 'operator',
    sections: [
      {
        heading: 'A plan for incoming calls',
        body: 'Four Star and Amtrak offer 24/7 live answering. Agree on your coverage hours, greeting and what operators should collect before a message or transfer.',
        points: [
          'Use a short list of prompts for job locations, account names and callback details.',
          'Name an on-call contact and a backup for urgent enquiries.',
          'Tell staff where routine messages arrive and who follows up.',
        ],
      },
      {
        heading: 'Dispatch and worker check-ins',
        body: 'A caller can trigger an on-call transfer. A missed worker check-in needs its own agreed schedule, contact sequence and escalation instructions. Keep separate records so staff can identify which procedure applies.',
      },
      {
        heading: 'Review the handoff',
        body: 'Before switching phone coverage, check a routine message, a transfer, a busy recipient and an unavailable on-call contact. Update the instructions when shifts, holidays or contact details change.',
      },
    ],
    questions: [
      {
        question: 'What should I have ready when requesting a quote?',
        answer: 'List your business lines, coverage hours, busiest periods and the calls that need an immediate transfer. Include any after-hours escalation process you already use.',
      },
      {
        question: 'Where can I learn more about worker check-ins?',
        answer: 'Visit Workforce safety for check-in schedules, contact procedures and escalation planning.',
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
    description: 'Browse 12 regional answering markets in British Columbia, Alberta, Saskatchewan and Ontario, with familiar local service names.',
    lead: 'Find answering by city or by the name on your account.',
    division: 'answering',
    image: 'region',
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
      { heading: market.legacyName ?? `${market.city} answering service`, body: market.localContext },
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
