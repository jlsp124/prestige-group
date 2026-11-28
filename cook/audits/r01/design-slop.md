# Prestige Group design audit · Round 1

I reviewed the settled homepage at 1440px and 390px, the security and installation overview at 1440px, and the answering directory, quote and support routes at 390px. I used the project’s captured United Carriers and Vast studies for comparison. The findings concern rendered hierarchy and composition. Keyboard, menu, hover, motion and form submission behavior were outside this still review. [Approved brief](../../BRIEF.md) · [Rendered stills](../../stills/r01/) · [Editorial reference study](../../../research/editorial-references.md)

## 1. Give each service one clear path · Major

**Evidence.** On `/`, the four-service index gives each row a link with an arrow and a separate boxed picture button. The picture button has a programmatic name but no visible label. At 390px its shared image sits below all four rows, roughly 320px down from the first toggle. A first-time visitor choosing between two adjacent controls can open the decorative preview when they meant to enter the service. On a phone the image change can occur outside their view. [Desktop index](../../stills/r01/desktop.png) · [Phone index](../../stills/r01/mobile.png) · [Division index component](../../../src/components/DivisionIndex.astro)

**Correction.** Make the name, description and arrow one obvious service link across the full row. Let the photo hold the layout as an editorial image. If an interactive desktop preview survives, give it a short visible label next to the image it changes and keep the phone list focused on navigation. This puts Terry’s service-discovery task first with the direct service names already in place.

## 2. Make the response story show the handoff · Major

**Evidence.** On `/` at 1440px, the service index, navy response section and industry section all use a photograph to the left of ruled rows ending in arrows. At 390px the pattern becomes stacked, and the response section opens with a tight headset portrait followed by three linked service descriptions. The portrait depicts answering, while the list leaves the customer to infer what moves from the installed device to monitoring staff and then to the designated contact. [Desktop sequence](../../stills/r01/desktop.png) · [Phone sequence](../../stills/r01/mobile.png)

**Correction.** Keep the navy chapter boundary and give the section a distinct sequence with three plainly ordered steps. Pair an installed device or technician detail with an operator at work and a verified handoff action. Let one illustrative scenario connect those steps and name who receives the alert or call. Use a quiet stacked sequence on phone. The United Carriers reference sustains a single operation across chapters. Prestige can apply that continuity to its own work and retain separate links in the service index. [United Carriers study](../../../research/editorial-references.md)

## 3. Put the city and provider list first on the answering directory · Major

**Evidence.** On `/answering/locations/` at 390px, the heading promises city or provider lookup, but the first filled body action repeats the global **Get a quote** and the skyline occupies nearly 300 vertical pixels. The directory heading begins around y=790 and the first city name is below the initial 844px fold. On `/support/` at the same width, **Find your provider** leads to contact content that starts within the first fold. [Phone directory](../../stills/r01/directory.png) · [Phone support](../../stills/r01/support.png)

**Correction.** Lead the directory with its province groups and the city/provider pairs. If an opening action helps, use **Browse cities** as an anchor to the list and put province shortcuts above it. The header already carries the quote path. Use the photo farther down only where it helps establish geographic context. Make the first named market visible in the first phone viewport.

## 4. Restore consistent phone edges · Moderate

**Evidence.** On `/` at 390px, the response and answering-locations blocks use about 242px of the available 350px content width, while the companies block uses about 260px. Their photos, list rules and arrows stop more than 90px ahead of the right edge established by the hero and industry sections. The extra wraps and empty rail make three consecutive modules look underfilled. The desktop heading-span selectors outrank the single-column phone reset for these sections. [Phone homepage](../../stills/r01/mobile.png) · [Homepage styles](../../../src/styles/home.css)

**Correction.** Scope those heading spans to the desktop grid or match their selector specificity in the phone rules. Let the photos and list dividers meet the common right edge. Keep any reading-width constraints on prose alone and check the crop and line breaks at 320px, 390px and the breakpoint. This uses Vast’s principle of a dependable phone edge and a crop adapted to its frame. [Vast study](../../../research/editorial-references.md)

## 5. Give the installation page a photograph of installation work · Moderate

**Evidence.** The 1440px `/security/` hero recrops the same empty concrete bay visitors saw on the homepage. The overview talks about alarm prewiring, cameras and controlled doors, but the opening image has no legible installation subject. The visitor changes pages while the photographic subject stays the same. [Desktop homepage](../../stills/r01/desktop.png) · [Desktop security overview](../../stills/r01/service.png)

**Correction.** Keep the wide daylight architecture on the homepage. Use a different, approved frame on the security overview with a clearly visible controlled entry, installer activity or installed device in its actual setting. The image should answer what this division works on. Vast’s cleanroom opening makes the hardware identifiable through scale and crop, a principle that also works for equipment details on a service page. [Vast study](../../../research/editorial-references.md)

Preserve the homepage’s architectural crop on phone, paper and navy palette, readable service descriptions, and visible support and quote routes. The support page already leads with provider and login choices, and the quote page makes its demonstration status clear next to the form. [Phone homepage](../../stills/r01/mobile.png) · [Phone support](../../stills/r01/support.png) · [Phone quote](../../stills/r01/quote.png)
