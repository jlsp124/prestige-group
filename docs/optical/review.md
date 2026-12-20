# A critique of the private site

The first complete implementation was the draft at `e3d6d28`. Three independent agents examined the same local build in separate studio, technical and visitor reviews. Their role-based feedback is useful criticism, not field research with customers. The studio reviewer also tested alternative line breaks, interrupted photographs and a menu cut in isolated browser contexts. The other two checked real local journeys independently, without making calls or editing the build.

I reviewed [all 31 pages](../../scripts/review-site.mjs) as full desktop and phone views and compared actual-size crops and [paired captures](../../scripts/compare-pages.mjs). Draft walkthroughs at 1440 × 900 and 390 × 844 ran for about 85 and 81 seconds. Local review used normal-rate FFmpeg decoding, one-second visual samples and consecutive frame strips at transitions. These are sampled observations, with no claim of watching every frame continuously. No reviewer received the original brief files, customer data or account access.

## Twelve separate perspectives

| Review | Defect and evidence on the first build | Decision |
| --- | --- | --- |
| Creative director | The brightest control at /quote/ demonstrated a local preview. The real path to a price looked like the support link. Removing the header action shifted Services about 100 px at 1440. A house symbol contradicted the shop in the alarm example. | Promote the real call action, keep the header steady and mark the shop. |
| Typography | All four service summaries ended with two words at 1440. At 390 “check in” straddled a line. Monitoring could separate a number from its unit. | Balance short introductory text and inspect every width before retaining it. |
| Motion | The desktop draft film shows a menu, Monitoring and Workforce safety sharing a frame around 49 s. A delayed business photo can show solid navy on both widths. The phone recording at 29 s shows a jump from the footer back to Services on closing Call. | Separate menu changes from page transitions, keep an image during decode and inspect history with a fragment. |
| Frontend | The Regina account page named Amtrak. Both the Call sheet and quote switched to Four Star. Replay was absent in the Prince George sheet. | Carry only a known market slug, share one contact inventory and check all twelve transitions. |
| Accessibility | At 390, Tab from directory search travelled past 12 results to sales and support and then back up. With scripts blocked, the menu covered the login destination. | Change document order and keep the native disclosure in flow until dismiss handlers work. WebKit also needed the primary result links included in the ordinary tab sequence. |
| Search | The test server concealed the real preview’s bare 404s at 29 valid slashless addresses. Four legacy-name titles omitted answering. | Keep slash canonicals and handle both inputs. Verify the built server separately, including recovery and query strings. Add the missing service words. |
| Business owner | “An operator’s view” in the camera guide left the reader with the installer. The station’s related page came after both questions and contact. | Link directly from the explanation of event-triggered review. Do the same for alarms. |
| Existing customer | “Hewberry Alarms Ltd.” and “Prestige Monitoring Station Inc.” returned an empty list. A dotted Replay phone number failed although hyphens worked. | Allow corporate endings and phone punctuation. Share provider aliases and avoid repeating the error twice. |
| First-time homeowner | The best time to call about wiring was in a closed answer and used “rough-in”. | Explain when to bring plans before the electrician starts. Prompt for town, stage and equipment in the price guide. |
| Commercial customer | An equipment enquiry opened a worker safety worksheet. No mention of shift or call volume beside an answering quote. | Give equipment its own service choice. Change the short preparation advice for each enquiry. |
| Older visitor | At 320 × 568 account help began below the visible phone sheet, after four numbers. Login put an external website before telephone assistance. | Place account help first and lead with answering numbers on the help page. |
| Sceptical shopper | The companies page repeated the homepage and the station region lacked a service qualifier. | Give each team a specific reason to call, link to first-party information and limit that regional statement to monitoring. Keep attributed local histories separate. |

## Revision one · structure and content

[Desktop quote comparison](revisions/01-quote.webp) and [the Regina journey on a phone](revisions/01-regina.webp), earlier view on the left. The original reviewer phone capture was at 1×, the follow-up at 2× reduced to CSS size. Compare the recipient, order and actions rather than font rasterisation.

Across 62 matched full-page pairs, 20 showed visible changes in the sampled rows. The phone quote grew by 123 CSS px. Keep that change because the phone and preparation advice are now ahead of optional fields. Other gains include the separate equipment route, name and number matching, the in-flow fallback menu and a steady header. The live demo must still be described as local.

All 66 [preview responses](../../scripts/check-preview.mjs) matched the intended pages after the slash fix. The 12 regional journeys retained their matching phone or provider profile. Confirmed that entering a fictional example initiated no requests. A first test counted a delayed favicon, so the test now begins that observation once initial loading is quiet. The early WebKit pass caught skipped native anchors. After explicitly including the key links in normal tab order, all six targeted cases passed.
