# Fourth independent design review

Three fresh reviewers assessed the rendered desktop, tablet and phone captures, utility states and motion frames against Lando Norris, Dropbox Brand and the annual reference comparisons. The panel returned **8.34/10** with no flagged critical blocker. The project target was 9.5/10. This was the fourth and final authorized panel. Its numbers apply to the build presented to that panel.

| Criterion | Weight | Panel mean | Evidence and finding |
| --- | ---: | ---: | --- |
| Originality and art direction | 20% | 8.2 | The paper step and long camera shadow establish a useful visual premise. The company list and closing journey conveyed less of the human response idea. |
| Typography | 15% | 8.3 | The opening hierarchy and responsive heading were clear. The 320px wordmark and long phone company names felt close-set. |
| Composition and spacing | 15% | 8.3 | The hero retained the stepped edge when it stacked on tablet. The city finder and company list relied on similar openings and ruled rows. |
| Photography and assets | 10% | 8.2 | The camera and Respond portrait identified the work quickly. The Verify room was harder to read on a phone. Three below-fold pictures appeared blank in a review still. |
| Animation and microinteractions | 10% | 8.1 | The bidirectional seam retained the same aperture. During the change, the outgoing photograph and incoming caption briefly competed. The review lacked paired normal and reduced-motion proof. |
| Mobile experience | 10% | 8.2 | The route actions remained accessible in the narrow masthead. The full-page phone capture raised the loading question. |
| Usability and accessibility | 10% | 8.7 | Providers, support and quote paths remained visible. The early quote summary exposed only city and service. |
| Technical and performance | 10% | 8.9 | The browser and performance files supported early access, route coverage and low local layout shift. Physical iPhone Safari, VoiceOver and field responsiveness remain unmeasured. |

## Corrections after scoring

- A cold, throttled phone scroll showed all three below-fold photographs ready at the first sample inside the viewport. The original full-page capture had not forced the lazy photos to decode. The replacement still explicitly decodes all four pictures first. [Cold-scroll and settled capture evidence](../../../tests/evidence.md)
- The incoming photo now decodes before the wipe. A pending marker acknowledges the requested control. The selection, caption, link and status update together when the incoming photo is dominant. The reduced-motion route updates them together on the decoded still. A tighter phone crop identifies the Verify scene. The paired clip also exposed the next heading shifting with a shorter caption. The final caption area holds the tallest state so the next section stays in place. [Motion ledger](../../../docs/motion.md)
- The Quote preview heading and the editable summary cover the full example request. The company section is shorter, uses more open tracking on phone, and includes a documented path from the Four Star and Amtrak notice to the shared portal information. The 320px masthead keeps a two-line wordmark so the independent controls fit. [Per-control provenance](../../../research/implementation-provenance.md)

The strongest next creative study would use client-cleared material from the same property, camera review and response. It would let a first-time visitor follow a specific case, using the same aperture that the current three licensed photographs share. The first-time recognition study and physical device review are still open. [Video close read and proposed tests](../../../research/video-close-read.md)
