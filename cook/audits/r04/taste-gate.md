# Homepage check against Taste

These checks were run on the black-glass layout before the final delayed-image and backdrop fixes. The first two passes reported 30 open findings each. The final pass found 29 after the menu’s outside click area became a decorative shade and native summary retained open and close semantics. Gate status remains **OPEN** after all three passes. No waivers. The independent copy scan returned zero failures and zero warnings across 31 pages. The separate performance pass warned about the three font families and a busy host. See [browser measurements](../../../tests/evidence.md) for separate local samples.

## Decisions

- **CTA and headline.** The front screen presents four direct service choices, their descriptions, Support and Call. Wide screens also offer Get a quote. The h1 is the requested light-revealed brand name. A separate headline or extra hero button would duplicate the first choices. A future customer test should check whether people understand the four options at a glance.
- **Phone numbers.** Four verified Canadian lines appear as visible text and international dial links inside the contact dialog. The generic test classified the North American numbering format as invented US numbers. The [provider evidence](../../../research/infrared-providers.md) records the source and remaining ownership questions. The site does not place calls during testing.
- **Effects and entrance.** The brief requested a programmable lens, real milestone-driven emitter progression and light on the lettering. These are implemented without the template’s entrance markers. Real interactive frames and fallback checks are available in the [preview](../../../docs/preview/README.md).
- **Grid.** The header occupies its own line. The lens is a bounded square on black. The caption is centred and each service occupies a different column. The footer stays compact. These choices account for the hero-size, edge, section-count and full-screen grid checks. The test for content spilling across the screen is separate and passes.
- **Risks.** The gate does not establish customer comprehension, browser graphics performance or physical-device accessibility. A cold first swipe during image decode and the provider sign-in route still warrant review.

## Individual open checks

| Check | Reported target | Width in px |
| --- | --- | --- |
| cta | `section#services` | 1440, 390 |
| copy-headline | `h1#prestige-name "PRESTIGE GROUP"` | 1440 |
| copy-fact | `h1#prestige-name "PRESTIGE GROUP"` | 1440 |
| effects-fit | `(the page)` | 1440 |
| phone-number | `ul.call-list > li:nth-of-type(1) > a > strong "778-475-4320"` | 1440 |
| phone-number | `ul.call-list > li:nth-of-type(2) > a > strong "250-374-0916"` | 1440 |
| phone-number | `ul.call-list > li:nth-of-type(3) > a > strong "250-374-4584"` | 1440 |
| phone-number | `ul.call-list > li:nth-of-type(4) > a > strong "306-781-7111"` | 1440 |
| phone-number | `div.call-content > ul.call-list > li:nth-of-type(1) > a "tel:+17784754320"` | 1440 |
| phone-number | `div.call-content > ul.call-list > li:nth-of-type(2) > a "tel:+12503740916"` | 1440 |
| phone-number | `div.call-content > ul.call-list > li:nth-of-type(3) > a "tel:+12503744584"` | 1440 |
| phone-number | `div.call-content > ul.call-list > li:nth-of-type(4) > a "tel:+13067817111"` | 1440 |
| hero-enter | `section#services` | 1440 |
| moment-none | `(the page)` | 1440 |
| hero-screen | `section#services > div.glass-stage > div.optics` | 1440 |
| hero-screen | `section#services > div.glass-stage > div.optics > div.lens-body` | 1440 |
| hero-screen | `div.glass-stage > div.optics > div.lens-body > canvas` | 1440 |
| section-height | `footer.site-footer "ServicesOur companiesAnswering locations"` | 1440 |
| section-height | `(screen-short) section#services "Prestige GroupSkip introSecurity systems"` | 1440, 390 |
| one-section | `footer.site-footer "ServicesOur companiesAnswering locations"` | 1440 |
| container-edges | `header.masthead "Prestige GroupGet a quoteSupportCallMenu"` | 1440 |
| container-edges | `a.skip.skip-link "Skip to content"` | 1440 |
| container-edges | `footer.site-footer "ServicesOur companiesAnswering locations"` | 1440 |
| container-edges | `h1#prestige-name > span "Prestige Group"` | 1440 |
| edge-left | `#services a "MonitoringAlarm signals and vide"` | 1440 |
| edge-left | `#services a "Telephone answeringLive calls an"` | 1440 |
| edge-left | `#services a "Workforce safetyCheck-ins and eq"` | 1440 |
| edge-left | `footer.site-footer a.foot-quote.text-link "Get a quote"` | 1440 |
| hero-fold | `#services section.hero.glass-hero "Prestige GroupSkip introSecurity"` | 1440, 390 |
