# Prestige design system

## Identity

Daylight ties the services to real working environments. The opening title and location fact occupy a solid paper inset against a sunlit camera and its shadow. On a phone the photo gets the full display width below the action and retains a shallower paper step. A typographic service index gives each route one clear target. The navy response sequence introduces the operator and offers distinct views of setting up a site, checking a signal and reaching the right person. Industry photography, a native city finder and a plain company index use different layouts. The existing review-file mark stays small in the shared shell.

| Token | Value | Placement |
| --- | --- | --- |
| Paper | `#F5F3EC` | Main canvas and text on dark photographs or navy surfaces |
| Ink | `#151E33` | Text, primary actions, navy story surface |
| Muted ink | `#424C59` | Reading support on light backgrounds |
| Surface | `#E7E9E3` | Division index, directory, question blocks, footer |
| Accent | `#A72E35` | Focus, hover, small location square |
| Line | `#C7C7BF` | Decorative list rules and divisions on paper |
| Adjusted ink | `#C9CFDB` | Supporting type on navy |
| Dark line | `#4E576C` | Decorative rules on navy |
| Division surfaces | `#EEE8DC`, `#E3E8EC`, `#E7E9E3`, `#EAE6D9` | The security, monitoring, answering and safety question bands share ink and use quieter photographic hues |

## Typography and geometry

- Archivo variable for headings and the wordmark. Typical display weight is 650 with slight negative tracking and deliberate word space. The opening scales from about 42px at narrow widths to 94px at 1440px.
- Public Sans variable for body, forms and navigation. Body starts at 16px. The homepage lead scales toward 21px.
- Shared edges use `clamp(20px, 4.65vw, 90px)` with 16px on the narrowest phone profile. The paper inset and ordinary interiors share the type edge. The homepage photo uses an intentional bleed and the response sequence retains a stable media frame.
- Desktop interiors use balanced columns for the primary hero and split rows for facts. The main home scenes use a twelve-column grid. Phone layouts use normal text order and full-width media, with compact crops where appropriate.
- Square frames and buttons, one-pixel decorative rules, zero resting shadows. Date and currency are shown only when supported by the page's content.

## Controls and media

- Primary actions are solid navy. Secondary actions are square outlines. Inline navigation gets an underlined text state or a plain direction arrow with a visible focus ring. Interactive targets generally start at 44px.
- The skip link appears immediately on keyboard focus. The mobile menu retains separate Support and Get a quote actions and discloses the main service destinations.
- Quote fields keep visible labels. Constraints guide completion, the first invalid field receives focus, and the result confirms local handling. Service and city appear beside the preview action. The entered fields remain editable until the visitor clears them or leaves the page.
- Photos use explicitly sized wide and compact WebP crops. The asset manifest records real source subjects and licenses. Alt text describes informative imagery and stays empty when the surrounding service text carries the same purpose. Aperture, focus cues and link feedback use the same accent drawn from the provided navy/red identity.
- Use service or verification descriptions in place of unverified badges or invented numbers. Client-approved signage and actual workplace images can replace the review mark or illustrative material through the same design slots.
- Interaction and motion timings, browser checks, and the reduced-motion behavior are documented in [motion](../docs/motion.md).
