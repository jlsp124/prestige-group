# Provisional SEO migration plan

**20 December 2026.** The new build preserves all 30 local paths. No live redirects, domain, portal or profile changes. The [search audit](search.md) covers both the locked preview and a locally built discovery fixture. These candidates still require an approved launch inventory. [Public evidence](../research/optical-business.md) supersedes the older provider notes. Send visitors to `/support/#client-login` for help while the separate sign-in service has an untrusted connection.

Public discovery on 27 November 2026. The final host, launch date, old host controls, analytics and publishable company list await confirmation. Redirect targets below are proposed paths on the eventual approved domain. They describe a future cutover.

## Coverage and metadata baseline

| Legacy site | Discovery evidence | Metadata and qualification |
| --- | --- | --- |
| Prestige Monitoring | Six public navigation destinations covering the homepage, About, services, home monitoring, business monitoring and Contact. Both quote and contact intent go through the old Contact page. The sitemap and robots endpoints did not yield usable results in either client used. | The public index shows a Kamloops alarm-monitoring homepage. Page titles are generic brand-qualified labels such as “Home Monitoring - Prestige Monitoring” and “Business Monitoring - Prestige Monitoring”. Capture actual canonical and meta descriptions when direct access is available. [Home and nav](https://prestigemonitoring.com/) · [Home monitoring](https://prestigemonitoring.com/home-monitoring/) · [Business monitoring](https://prestigemonitoring.com/business-monitoring/) · [Contact](https://prestigemonitoring.com/contact-us/) |
| Four Star Communications | Public robots file declares a sitemap index with one page sitemap. The page sitemap provided 17 successful HTML pages with self-referencing canonicals. Seven location aliases under `/our-services/` returned one 301 to matching `/our-locations/` pages. The same sitemap includes image entries, many duplicated. | The 17 page responses had HTML titles and self-referencing canonicals. The parser found no standard `meta name="description"` on those 17 pages. The homepage provides index/follow metadata. Current city titles retain the local name. [Robots](https://fourstarcommunications.com/robots.txt) · [Sitemap index](https://fourstarcommunications.com/sitemap_index.xml) · [Page sitemap](https://fourstarcommunications.com/page-sitemap.xml) · [Locations](https://fourstarcommunications.com/our-locations/) |
| Amtrak Communications | Eleven public HTML pages surfaced through the navigation and footer, including five regional pages. The service submenu reaches the same Services page via fragments. Its sitemap and robots endpoints could not be retrieved during this pass. | The indexed home title names Amtrak Communications Inc. and the five Saskatchewan market names. Keep the full brand and the service/geography in appropriate destinations to distinguish it from rail searches. Canonical and description metadata require direct verification. [Home and nav](https://amtrak365.com/) · [Services](https://amtrak365.com/services/) |
| Hewberry Alarms | The 20 December recheck loaded the [main site](https://www.hewberryalarms.ca/), [contact](https://www.hewberryalarms.ca/contact/), [shop](https://www.hewberryalarms.ca/shop/) and [store account](https://www.hewberryalarms.ca/my-account/). | Obtain a full CMS and historic URL export. Keep commerce, store sign-in and billing functions at their existing destinations. |
| CPH Communications | Public profile lives under Four Star's locations. The older Four Star services alias resolves to it. No standalone CPH domain was verified. | Preserve Cobourg and Port Hope answering intent and the CPH name on the corresponding approved location page. [CPH profile](https://fourstarcommunications.com/our-locations/cph-communications/) |

## Source-to-destination candidates

Paths in the first column are literal paths on the named legacy host. Where indicated, equivalent sources share a destination once the service and customer pathway are confirmed. A hold keeps a route outside the migration rules until the listed dependency is settled.

### Prestige Monitoring and Hewberry

| Legacy host and path | Candidate | Content needed at destination |
| --- | --- | --- |
| `prestigemonitoring.com/` | `/monitoring/` | Visible Prestige Monitoring brand and Kamloops context. Include an existing-customer service route. |
| `prestigemonitoring.com/about-us/` | `/our-companies/` | Prestige Monitoring history and approved FAQs as appropriate. Include the monitoring route. |
| `prestigemonitoring.com/services/` | `/monitoring/` | Alarm, video, fire/flood and elevator pathways based on confirmed services. |
| `prestigemonitoring.com/home-monitoring/` | `/monitoring/alarm-monitoring/` | Residential alarm monitoring, supported connection types, and a contextual link to security systems. |
| `prestigemonitoring.com/business-monitoring/` | `/monitoring/alarm-monitoring/` | Business monitoring, plus contextual links for video, life-safety monitoring and worker check-ins. Maintain a dedicated destination if the combined page cannot serve commercial intent. |
| `prestigemonitoring.com/contact-us/` | `/contact/` if published, otherwise `/support/` with a quote link | The legacy route captures quote and support intent. Retain both, including the confirmed monitoring contact. |
| `www.hewberryalarms.ca/` and verified aliases | `/security/` | The target names Hewberry in Vernon and links to support. Hold until the historic inventory and host permissions are confirmed. |
| `www.hewberryalarms.ca/contact/` | `/contact/#hewberry` | Preserve installation phone and service access. Retain the existing page until the client resolves any email, form and address differences. |
| `www.hewberryalarms.ca/shop/` and `/my-account/` | Keep on provider host | No replacement shop or authentication flow in this site. |
| Additional Hewberry service or contact paths | Domain-owner inventory required | Match the original intent to the approved security installation, video surveillance, access control or contact/support destination for each URL. |

### Four Star Communications

| `fourstarcommunications.com` path | Candidate | Content needed |
| --- | --- | --- |
| `/` | `/answering/` | Four Star recognition and existing-client entry point. |
| `/our-services/` | `/answering/` | Live answering, call patching, messaging and workforce safety links. |
| `/about-us/` | `/our-companies/` | Verified Four Star identity and heritage. |
| `/contact-us/` | `/contact/` if published, otherwise `/support/` with a quote link | Distinguish onboarding/sales and existing customer support. |
| `/our-locations/` | `/answering/locations/` | Regional directory and coverage labels. |
| `/our-locations/spot-monitoring/` | `/worker-safety/` | Collect check-ins and device escalation into the working-alone section. |
| `/our-locations/cph-communications/` | `/answering/locations/cobourg/` | Preserve CPH name and present Cobourg plus Port Hope answering intent. |
| `/our-locations/replay-message-centre/` | `/answering/locations/prince-george/` | Keep Replay name and Prince George contact. |
| `/our-locations/pro-answering-service-fsj/` | `/answering/locations/fort-st-john/` | Keep Pro Answering Service name and Fort St. John intent. |
| `/our-locations/vernon-answering-service/` | `/answering/locations/vernon/` | Preserve answering interest separately from Hewberry installation. |
| `/our-locations/lloydminster-answering-service/` | `/answering/locations/lloydminster/` | Keep the local name and correct province for any published office. |
| `/our-locations/edmonton-answering-service/` | `/answering/locations/edmonton/` | Preserve live answering in Edmonton. |
| `/our-locations/amtrak-communications/` | `/answering/locations/regina/` | Keep Amtrak Communications name and Regina/Prairie context. |
| `/our-locations/kindersley-answering-service/` | `/answering/locations/kindersley/` | Compare with Amtrak's Kindersley page before merging. |
| `/our-locations/estevan-communications/` | `/answering/locations/estevan/` | Compare with Amtrak's Estevan page before merging. |
| `/our-locations/saskatoon-answering-service/` | `/answering/locations/saskatoon/` | Compare with Amtrak's Saskatoon page before merging. |
| `/our-locations/swift-current-answering-services/` | `/answering/locations/swift-current/` | Compare with Amtrak's Swift Current page before merging. |

Also send the seven confirmed old `/our-services/` aliases for CPH, Kindersley, Lloydminster, Pro Answering Service FSJ, Replay, Swift Current and Vernon directly to the corresponding final targets. Their present 301 to the old location route can be removed from the future chain when the old host's rules are updated. Four Star sitemap images require a separate content and rights review based on actual inbound demand. A replacement image is only appropriate when it serves the same use and is approved.

### Amtrak Communications

| `amtrak365.com` path | Candidate | Content needed |
| --- | --- | --- |
| `/` | `/answering/locations/regina/` | Amtrak Communications identity, regional coverage, service links and the approved client route. Consider `/answering/` if the dedicated regional page cannot serve the homepage intent. |
| `/services/` | `/answering/` | Include direct links to live answering, monitoring, elevator communications and workforce safety. The existing menu points to in-page service fragments. Retain matching destination anchor IDs or map important backed links at the page level. |
| `/working-alone/` | `/worker-safety/` | Lone-worker program, check-ins and approved escalation descriptions. |
| `/spot-monitoring/` | `/worker-safety/` | Preserve the useful device/check-in material. Route equipment and site alarms separately to `/worker-safety/industrial-monitoring/` when that is the confirmed offering. |
| `/amtrak-communications-regina/` | `/answering/locations/regina/` | Keep official Amtrak Communications name and local contact. |
| `/saskatoon-answering-service/` | `/answering/locations/saskatoon/` | Keep regional service and contact. |
| `/estevan-telephone-answering-service/` | `/answering/locations/estevan/` | Keep regional service and contact. |
| `/kindersley-telephone-answering-service/` | `/answering/locations/kindersley/` | Keep regional service and contact. |
| `/swift-current-telephone-answering-service/` | `/answering/locations/swift-current/` | Keep regional service and contact. |
| `/request-a-quote/` | `/quote/` | Hold cutover until the production form sends through an approved route and receipt handling has been verified. |
| `/privacy-policy/` | Approved replacement privacy URL or keep legacy page | Confirm equivalent approved policy text and operator before mapping. |
| Separate Four Star client portal | Keep current portal route pending owner decision | Public Amtrak navigation identifies this path on the separate client portal. Preserve its host and access workflow while the marketing site moves. |

For a proposed city service route absent from the approved content registry, preserve the legacy landing page pending client confirmation. A regional hub is a later fallback only when it answers the same need and contains the right brand and contact. URLs without an equivalent resource should return a helpful 404 or 410 at migration.

## Production preparation and verification

1. **Baseline and ownership.** Obtain Search Console verification on participating old and new properties and identify DNS, TLS and redirect owners. Export indexed URL samples, link reports, daily search clicks and impressions, high-value landing pages, CMS routes and logs. Compare public findings with those inventories. Confirm each distinct mail, login, application and API host that must keep working.
2. **Content and signals.** Approve final page titles, distinct descriptions, relevant headings and visible legacy brand continuity. Make internal links and the XML sitemap use each final HTTPS URL and use a self-referencing canonical on each indexable page. Keep preview assets out of a public sitemap and use real access control for a private preview. [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
3. **Structured data.** Review the implemented organization, service and breadcrumb data against the approved entity record. Consider `LocalBusiness` for confirmed visitable locations with matching visible name, address, telephone and hours. Keep coverage profiles with no office distinct from office schema. Test public-ready examples before rollout. [Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) · [Local Business](https://developers.google.com/search/docs/appearance/structured-data/local-business) · [Structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
4. **Cutover design.** Plan one-hop server-side permanent `301` or `308` redirects from each old public URL to its actual final destination. Test apex, www, HTTP, HTTPS, slash usage, known aliases and meaningful query parameters. Audit protocol and hostname hops and run GET-based verification on historical routes. Ensure live coverage, service and support destinations return 200 and that unmapped requests return the expected status. [Google migration guide](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes) · [Google redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects)
5. **Search Console and monitoring.** Submit the new sitemap after launch, request Change of Address only for eligible whole-domain moves after redirects work and verify ownership of both properties. Plan coordinated rollout if multiple domains consolidate. Use live URL Inspection, Page Indexing, server logs and property-level searches to compare old/new index transfer, soft 404s, 5xx, clicks and coverage of brand and regional searches. Review daily in the first two weeks and weekly through stabilization. Retain redirects for at least a year and preferably longer for customer bookmarks and backlinks. [Change of Address tool](https://support.google.com/webmasters/answer/9370220?hl=en) · [Google migration guide](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)

The local concept has no production redirect authority. Approve the complete inventory, final domain, client portal handling, verified support routes, branch coverage and launch owners before adopting this map.

The old candidate paths and the additional Hewberry contact fragment have matching local destinations. These are editorial recommendations only. Preserve transactional pages on their original hosts.
