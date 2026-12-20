# Visitor journeys and route review

The [original route map](page-coverage.md) still governs all 23 source destinations. Every existing page returned 200 with a heading in the local, unstyled, script-free baseline on 20 December. The missing route returned 404. The [evidence key](../research/optical-business.md) distinguishes public facts from the client proposal. These journeys are design tests based on those tasks, without a claim of user interviews.

## Who arrives and why

| Visitor and starting knowledge | Worry and deciding question | Evidence that helps | Shortest useful route and action | Likely reason to leave |
| --- | --- | --- | --- | --- |
| Homeowner with a new house, unsure about equipment | Costly rewiring. Can someone fit an alarm here? | H shows residential prewiring and retrofits. M explains what happens to signals. | Security → Alarm systems → call Hewberry with the town and construction stage. | A page that only sells monitoring. |
| Older homeowner needing help, with a bill and no password | Getting stuck online. Who can I speak with? | Large, labelled numbers and the name printed on the bill. | Call or Support → select provider → dial. Keep numbers readable without JavaScript. | An account gate, small type or an automatic jump. |
| Business owner who knows a camera is needed | Unusable footage at night. Can I see the doorway clearly and who will look? | H camera installation and M operator review explained separately. | Security → Video surveillance → ask about views and recording, then follow Remote video. | A product catalogue with no examples. |
| Contractor with drawings and a closing date for walls | Rework. When should the installer be involved? | H construction prewire. Explain cable routes and future doors. | Security → Alarm systems and prewiring → phone with site and project stage. | A long form before finding the right trade. |
| Property manager with changing tenants | Lost keys and old permissions. Can staff access different doors? | H card and keypad examples, questions about existing locks and schedules. | Access control → discuss door list with Hewberry. | A generic camera pitch or a universal compatibility promise. |
| Company losing calls after hours | Missing urgent work. Who takes the message and where does it go? | F/A transfer and message options shown in an example. | Telephone answering → choose a routine or urgent call → regional listing or phone. | An abstract list of features with no delivery detail. |
| Employer with a lone worker and shift times | A missed check and patchy cell service. Who would be contacted? | W scheduled contact, device options and plan-specific callout. | Workforce safety → missed check-in → discuss the schedule with Amtrak or Four Star. | A legal guarantee or unexplained acronym. |
| Owner with an alarm and an existing panel | Paying twice. Can this equipment connect to another station? | M's published questions on panel and connection. | Alarm monitoring → ask the station about the model and connection. | An automatic promise that everything works. |
| Current customer with a fault or changed contact | Sending sensitive details to sales. Is it an equipment issue or a monitoring change? | H maintenance and M monitoring have separate lines. | Support → match provider on bill → contact the right office. | A sales quote as the only path. |
| Customer comparing providers and terms | Confusing group identity. Where is monitoring based and what is included? | Named operators, service-specific geography and preparation questions. | Companies → Monitoring → call for scope and price. | Unsupported statistics, implied certification or vague coverage. |
| Visitor who remembers Replay, CPH or another legacy name | Lost account access. Is this the same service? | Public profile, recognisable locality and the current published line where corroborated. | Support → type a name or city → regional detail or login help. | A forced redirect or wrong shared contact. |
| New visitor unsure which service applies | Jargon. Is this a phone call, signal, door or check-in? | A concrete situation beside each service and a choice of next steps. | Home → example by situation → service, or Contact for a named number. | A lens with no explanation or hover-only choices. |

## Destination decisions

| Existing path | Preserve and improve |
| --- | --- |
| `/` | The existing main has only 22 unstyled words. Expand into a continuous group introduction, service index, answered-call example, real applications, named businesses, scope and questions. Keep support immediate. |
| `/security/` | Installation by Hewberry, homeowner, trades and commercial paths. Keep one-click service choices and provider dialling. |
| `/security/alarm-systems/` | New build wiring, upgrades and repairs. Add the owner of the work, compatibility questions and the point to involve the installer. |
| `/security/video-surveillance/` | Night sightlines, storage and recording. Explain how a camera system differs from operator review. |
| `/security/access-control/` | Keys, cards, schedules, entry permissions, building hardware and changes in tenancy. |
| `/monitoring/` | Live Kamloops operation and response sequence with a credible route to the station. Keep native step links. |
| `/monitoring/alarm-monitoring/` | Existing panel and communication options, changing contacts and switching questions. |
| `/monitoring/remote-video-monitoring/` | Alarm-triggered review. Hold scheduled guarding and voice warnings. Preserve the moving property view with a still. |
| `/monitoring/fire-flood/` | Keep the path. Explain fire, water, temperature and who receives the signal. |
| `/answering/` | Two call outcomes, hours, evidence, entry to the directory and a direct example. |
| `/answering/live-answering/` | Information to collect, dispatch and a call plan. Distinguish worker check-ins. |
| `/answering/locations/` | Search, clear, empty results and all 12 city entries in HTML. Preserve provincial groupings. |
| `/answering/locations/{city}/` | Keep all twelve [mapped slugs](page-coverage.md). The [individual decisions](../research/optical-business.md#answering-entries-and-exceptions) cover every market. Restore local planning prompts and related paths missing from the old template. Fix the joined words in the extracted headings. |
| `/worker-safety/` | Explain expected and missed calls and alternatives for workers away from cell service. |
| `/worker-safety/industrial-monitoring/` | Separate an elevator phone from a plant or well-site signal. Also link from Monitoring. |
| `/our-companies/` | Service responsibilities, account names and attributed local history. No claims about acquisition. |
| `/support/` | Name, number and city search. Keep equipment, station, answering and worker lines distinct. Retain provider fragments and login fallback. |
| `/contact/` | Telephone directory by task, additional local answering lines and quote preparation. |
| `/quote/` | Maintain the service query allowlist, validation, edit, clear and local result. Offer an actual phone alternative throughout. |
| `/404.html` | True missing status, useful recovery to services, help and the homepage. |

## Separate proposals

A concise preview privacy page can explain what remains in memory, what happens when a visitor calls another business and what needs approval before going live. No invented legal policy. Avoid new thin city or industry landing pages. Keep legacy URLs distinct from the [proposed migration](seo-migration.md). Preserve the existing shop, login, checkout, equipment listings, customer portals, email and historic hosts until the relevant owners decide separately.
